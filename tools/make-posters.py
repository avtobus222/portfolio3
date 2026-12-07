# python3 tools/make-posters.py . имя1 имя2  — рисует images/3d/имя.webp для models/имя.glb (нужны numpy и Pillow). Только цвета материалов, без текстур.
import json,struct,sys,math,os
import numpy as np
from PIL import Image
root=sys.argv[1]
W,H,SS=1000,750,2
def load(path):
    d=open(path,"rb").read()
    cl,_=struct.unpack("<II",d[12:20]);j=json.loads(d[20:20+cl])
    off=20+cl;bl,_=struct.unpack("<II",d[off:off+8]);bin_=d[off+8:off+8+bl]
    return j,bin_
CT={5126:("f4",np.float32),5123:("u2",np.uint16),5125:("u4",np.uint32),5121:("u1",np.uint8)}
NC={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT4":16}
def acc(j,b,i):
    a=j["accessors"][i];bv=j["bufferViews"][a["bufferView"]]
    dt=CT[a["componentType"]][1];nc=NC[a["type"]]
    st=bv.get("byteStride") or dt().nbytes*nc
    start=bv.get("byteOffset",0)+a.get("byteOffset",0)
    arr=np.ndarray((a["count"],nc),dtype=dt,buffer=b,offset=start,strides=(st,dt().nbytes))
    return np.array(arr)
def qmat(q):
    x,y,z,w=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),0],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),0],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),0],[0,0,0,1]])
def nmat(n):
    if "matrix" in n: return np.array(n["matrix"]).reshape(4,4).T
    T=np.eye(4);T[:3,3]=n.get("translation",[0,0,0])
    R=qmat(n.get("rotation",[0,0,0,1]))
    S=np.diag(list(n.get("scale",[1,1,1]))+[1])
    return T@R@S
def collect(j,b):
    tris=[];nors=[];cols=[]
    def walk(i,M):
        n=j["nodes"][i];M=M@nmat(n)
        if "mesh" in n:
            for p in j["meshes"][n["mesh"]]["primitives"]:
                pos=acc(j,b,p["attributes"]["POSITION"]).astype(np.float64)
                nor=acc(j,b,p["attributes"]["NORMAL"]).astype(np.float64) if "NORMAL" in p["attributes"] else None
                idx=acc(j,b,p["indices"]).reshape(-1) if "indices" in p else np.arange(len(pos))
                P=(np.c_[pos,np.ones(len(pos))]@M.T)[:,:3]
                if nor is not None:
                    N=nor@np.linalg.inv(M[:3,:3]).T;N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
                else: N=np.zeros_like(P)
                m=j["materials"][p["material"]] if "material" in p else {}
                c=np.array(m.get("pbrMetallicRoughness",{}).get("baseColorFactor",[.8,.8,.8,1])[:3])
                c=np.clip(c,0,1)**(1/2.2)
                t=idx.reshape(-1,3)
                tris.append(P[t]);nors.append(N[t]);cols.append(np.broadcast_to(c,(len(t),3)))
        for ch in n.get("children",[]): walk(ch,M)
    sc=j["scenes"][j.get("scene",0)]
    for r in sc["nodes"]: walk(r,np.eye(4))
    return np.concatenate(tris),np.concatenate(nors),np.concatenate(cols)
def render(path,out):
    j,b=load(path);T,Nn,C=collect(j,b)
    az=math.radians(30);el=math.radians(15)
    Ry=np.array([[math.cos(-az),0,math.sin(-az)],[0,1,0],[-math.sin(-az),0,math.cos(-az)]])
    Rx=np.array([[1,0,0],[0,math.cos(el),-math.sin(el)],[0,math.sin(el),math.cos(el)]])
    R=Rx@Ry
    Tv=T@R.T;Nv=Nn@R.T
    mn=Tv.reshape(-1,3).min(0);mx=Tv.reshape(-1,3).max(0);ctr=(mn+mx)/2
    sz=mx-mn;s=min(W*SS*.74/sz[0],H*SS*.70/sz[1])
    X=(Tv[:,:,0]-ctr[0])*s+W*SS/2;Y=-(Tv[:,:,1]-ctr[1])*s+H*SS*.46;Z=Tv[:,:,2]
    Wd,Hd=W*SS,H*SS
    zb=np.full((Hd,Wd),-1e9);img=np.zeros((Hd,Wd,3));al=np.zeros((Hd,Wd))
    L=np.array([-.45,.65,.62]);L/=np.linalg.norm(L)
    for k in range(len(X)):
        x=X[k];y=Y[k]
        x0=max(int(math.floor(x.min())),0);x1=min(int(math.ceil(x.max())),Wd-1)
        y0=max(int(math.floor(y.min())),0);y1=min(int(math.ceil(y.max())),Hd-1)
        if x1<x0 or y1<y0: continue
        den=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(den)<1e-9: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
        a=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/den
        bb=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/den
        c=1-a-bb;m=(a>=-1e-4)&(bb>=-1e-4)&(c>=-1e-4)
        if not m.any(): continue
        z=a*Z[k][0]+bb*Z[k][1]+c*Z[k][2]
        sub=zb[y0:y1+1,x0:x1+1];m&=z>sub
        if not m.any(): continue
        n=a[...,None]*Nv[k][0]+bb[...,None]*Nv[k][1]+c[...,None]*Nv[k][2]
        n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-9)
        n=np.where(n[...,2:3]<0,-n,n)
        d=np.clip((n*L).sum(2),0,1)
        h=n[...,1]*.5+.5
        sh=.30+.18*h+.62*d
        sp=np.clip((n*np.array([-.2,.5,.84])).sum(2),0,1)**24*.25
        col=np.clip(C[k]*sh[...,None]+sp[...,None],0,1)
        sub[m]=z[m];img[y0:y1+1,x0:x1+1][m]=col[m];al[y0:y1+1,x0:x1+1][m]=1
    # мягкая тень на «полу»
    ys,xs=np.nonzero(al>0);yb=ys.max();cx=(xs.min()+xs.max())/2;rw=(xs.max()-xs.min())*.42
    gy,gx=np.mgrid[0:Hd,0:Wd]
    e=((gx-cx)/rw)**2+((gy-(yb+rw*.05))/(rw*.16))**2
    sh=np.clip(1-e,0,1)**1.5*.45*(1-al)
    # вниз до обычного размера
    def ds(a):return a.reshape(H,SS,W,SS,*a.shape[2:]).mean((1,3))
    A=ds(al);Cc=ds(img*al[...,None]);Sh=ds(sh)
    rgb=np.where(A[...,None]>0,Cc/np.maximum(A[...,None],1e-6),0)
    ra=A+Sh*(1-A)
    shc=np.array([.05,.02,.10])
    rgb=np.where(ra[...,None]>0,(rgb*A[...,None]+shc*(Sh*(1-A))[...,None])/np.maximum(ra[...,None],1e-6),0)
    out_img=np.dstack([np.clip(rgb*255,0,255),np.clip(ra*255,0,255)]).astype(np.uint8)
    Image.fromarray(out_img,"RGBA").save(out,"WEBP",quality=82,method=6)
    print(os.path.basename(out),len(T),"tris",os.path.getsize(out)//1024,"KB")
os.makedirs(root+"/images/3d",exist_ok=True)
for n in sys.argv[2:]:
    render(f"{root}/models/{n}.glb",f"{root}/images/3d/{n}.webp")
