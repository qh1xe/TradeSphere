import test from 'node:test';
import assert from 'node:assert/strict';
import { cropRectangle } from '../resources/js/avatar-crop.mjs';
test('landscape and portrait images start with a centered square crop', () => {
    assert.deepEqual(cropRectangle(1200,800), {x:200,y:0,size:800});
    assert.deepEqual(cropRectangle(800,1200), {x:0,y:200,size:800});
});
test('zoom and positioning reach edges without exposing blank pixels', () => {
    assert.deepEqual(cropRectangle(1200,800,2,100,100), {x:800,y:400,size:400});
    assert.deepEqual(cropRectangle(1200,800,2,0,0), {x:0,y:0,size:400});
    for (const zoom of [1,1.5,3]) for (const position of [0,50,100]) {
        const {x,y,size} = cropRectangle(720,1280,zoom,position,position);
        assert.ok(x >= 0 && y >= 0 && x + size <= 720 && y + size <= 1280);
    }
});
