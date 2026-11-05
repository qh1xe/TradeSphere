import test from 'node:test';
import assert from 'node:assert/strict';
import {deleteOwnComment} from '../resources/js/comment-management.mjs';

const comment = {id:12, user_id:'author'};
function mock(response = {data:{id:12}, error:null}) {
    const calls=[];
    const query={
        delete() { calls.push(['delete']); return this; },
        eq(key,value) { calls.push(['eq',key,value]); return this; },
        select(fields) { calls.push(['select',fields]); return this; },
        async single() { return response; },
    };
    return {calls, from(table) { calls.push(['from',table]); return query; }};
}
test('only the comment author can request deletion', async () => {
    const client=mock();
    for (const id of [null,'other']) await assert.rejects(deleteOwnComment(client,comment,id), /own comments/);
    assert.deepEqual(client.calls,[]);
});
test('deletes by both comment ID and author and confirms the deleted row', async () => {
    const client=mock();
    await deleteOwnComment(client,comment,'author');
    assert.deepEqual(client.calls,[['from','comments'],['delete'],['eq','id',12],['eq','user_id','author'],['select','id']]);
});
test('denied and missing deletions report failure', async () => {
    for (const response of [{data:null,error:null},{data:null,error:{message:'denied'}}]) {
        await assert.rejects(deleteOwnComment(mock(response),comment,'author'), /could not be deleted/);
    }
});
