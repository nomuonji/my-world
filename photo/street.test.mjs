import test from 'node:test';import assert from 'node:assert/strict';import {edgePoint,nearestEdge,bearing,neighbors,routeFrom} from './street.mjs';
const g={nodes:[{id:'a',x:0,y:0},{id:'b',x:10,y:0},{id:'c',x:10,y:10}],edges:[['a','b'],['b','c']]};
test('street position is constrained to actual registered edges',()=>{assert.deepEqual(edgePoint(g,'a','b',.25),{x:2.5,y:0});assert.deepEqual(edgePoint(g,'a','b',3),{x:10,y:0});assert.throws(()=>edgePoint(g,'a','c',.5));assert.deepEqual(nearestEdge(g,4,1),{a:'a',b:'b',t:.4,distance:1});assert.deepEqual(neighbors(g,'b'),['a','c']);});
test('north/east bearings align with map coordinates',()=>{assert.equal(bearing({x:0,y:0},{x:0,y:-1}),0);assert.equal(bearing({x:0,y:0},{x:1,y:0}),Math.PI/2);});

test('routes from a point between junctions begin at an actual adjacent endpoint',()=>{assert.deepEqual(routeFrom(g,{a:'a',b:'b',t:.8},'c'),['b','c']);assert.deepEqual(routeFrom(g,{a:'a',b:'b',t:.2},'a'),['a']);});
