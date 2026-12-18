"""World distances in meters, time in seconds, Y up, angles in radians."""
import numpy as np
import math

def unit(v):
    v=np.asarray(v,float)
    length=np.linalg.norm(v)
    if not np.isfinite(length) or length<1e-9: raise ValueError("Degenerate direction")
    return v/length

def track(keys,t):
    """Time-aware cubic interpolation of (time, point) pairs with resting ends."""
    times=np.array([k[0] for k in keys],float)
    p=np.array([k[1] for k in keys],float)
    if len(times)<2 or not np.all(np.diff(times)>0): raise ValueError("Unordered keys")
    i=int(np.clip(np.searchsorted(times,t)-1,0,len(times)-2))
    dt=times[i+1]-times[i]
    u=np.clip((t-times[i])/dt,0,1)
    def slope(j):
        if j==0 or j==len(p)-1:return 0
        left=(p[j]-p[j-1])/(times[j]-times[j-1])
        right=(p[j+1]-p[j])/(times[j+1]-times[j])
        return np.where(left*right>0,np.sign(left)*np.minimum(abs(left),abs(right)),0.)
    return p[i]*(1-u)**2*(1+2*u)+p[i+1]*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*slope(i)-u*slope(i+1))

def orbit(center,radius,angle,height):
    if radius<=0:raise ValueError('Radius')
    return np.asarray(center)+[radius*math.sin(angle),height,radius*math.cos(angle)]

def ik(root,end,pole,a,b):
    """Return elbow or knee, pole is a world point."""
    r=np.asarray(root,float)
    d=np.asarray(end,float)-r
    n=np.linalg.norm(d)
    if min(a,b)<=0 or not abs(a-b)<=n<=a+b: raise ValueError("Unreachable socket")
    axis=unit(d)
    x=(a*a+n*n-b*b)/(2*n)
    h=math.sqrt(max(0,a*a-x*x))
    if h<1e-8:return r+axis*x
    p=np.asarray(pole)-r
    return r+axis*x+unit(p-axis*np.dot(p,axis))*h

def flight(pos,velocity,t):
    return np.asarray(pos)+np.asarray(velocity)*t+[0,-4.905*t*t,0]

def shadow(point,sun,y=0):
    s=unit(sun)
    if s[1]<=0 or point[1]<y:raise ValueError('Invalid projection')
    return np.asarray(point)-(point[1]-y)*s/s[1]

def shade(rgb,normal,sun,fill=.32,key=.85):
    c=np.array(list(bytes.fromhex(rgb)) if isinstance(rgb,str) else rgb,float)/255
    lin=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    lin=np.clip(lin*(fill+key*max(0,np.dot(unit(normal),unit(sun)))),0,1)
    return tuple(np.rint(255*np.where(lin<=.0031308,12.92*lin,1.055*lin**(1/2.4)-.055)).astype(int).tolist())
