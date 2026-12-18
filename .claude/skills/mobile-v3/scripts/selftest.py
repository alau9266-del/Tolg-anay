import unittest
import numpy as np
import motion as m
from audit import camera,timing,Review
from PIL import Image

class Tests(unittest.TestCase):
    def test_constraints(self):
        view=([0,0,-5],[0,0,0],50)
        camera(*view,dict(points={'face':[0,0,0]},heads={'p':([0,.2,0],[0,0,0])}))
        for bad in [
            dict(points={'face':[4,0,0]}),
            dict(heads={'p':([0,5,0],[0,0,0])}),
            dict(heads={'p':([0,1,0],[0,0,0])}),
            dict(links={'hand':([0,0,0],[1,0,0],0,.01)}),
            dict(gaps={'roof':(-.2,0)}),
            dict(points={'x':[0,0,0]},band=(.4,.6)),
            dict(points={'x':[0,0,-7]})]:
            with self.subTest(bad=bad),self.assertRaises(ValueError):camera(*view,bad)
        with self.assertRaises(ValueError):camera([0,0,0],[0,0,0],50,{})
    def test_kinematics(self):
        e=m.ik([0,0,0],[1,0,0],[0,1,0],.7,.6)
        self.assertAlmostEqual(np.linalg.norm(e),.7)
        self.assertAlmostEqual(np.linalg.norm(e-[1,0,0]),.6)
        with self.assertRaises(ValueError):m.ik([0,0,0],[3,0,0],[0,1,0],1,1)
        self.assertAlmostEqual(m.flight([0,5,0],[0,0,0],1)[1],.095)
    def test_route(self):
        self.assertTrue(np.allclose(m.track([(0,[0,1]),(1,[2,3])],.5),[1,2]))
        self.assertTrue(np.allclose(m.orbit([0,0,0],2,0,1),[0,1,2]))
        with self.assertRaises(ValueError):m.track([(0,1),(0,2)],0)
    def test_light(self):
        self.assertTrue(np.allclose(m.shadow([1,1,1],[1,1,0]),[0,0,1]))
        self.assertGreater(m.shade('ffffff',[0,1,0],[0,1,0])[0],m.shade('ffffff',[0,1,0],[0,-1,0])[0])
    def test_audio(self):
        w=dict(word='bir',start=0,end=.5)
        timing([w],1)
        for words in [[],[w,w],[dict(w,end=2)]]:
            with self.assertRaises(ValueError):timing(words,1)
    def test_blank(self):
        r=Review()
        for i in range(6):r.inspect(i,Image.new('RGB',(16,16)),{},8,i==0)
        self.assertIn([4,'possible hold'],r.report['warnings'])
        self.assertEqual(r.report['stills'][0]['median'],0)
if __name__=='__main__':unittest.main()
