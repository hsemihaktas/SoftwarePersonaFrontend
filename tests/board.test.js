import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boardReducer as reduce, createInitialState } from '../src/utils/boardReducer.js';
import { seedData } from '../src/utils/seedData.js';
import { validateBoard } from '../src/utils/validateBoard.js';
const initial = () => createInitialState(structuredClone(seedData));
test('same-column sorting preserves every card and requested order', () => {
 const s=reduce(initial(),{type:'MOVE_CARD',cardId:'card-1',sourceColId:'col-1',targetColId:'col-1',newIndex:2});
 assert.deepEqual(s.board.columns[0].cardIds,['card-2','card-3','card-1']);validateBoard(s.board);
});
test('edit and stage change are one atomic undoable operation', () => {
 const before=initial();const s=reduce(before,{type:'UPDATE_CARD',cardId:'card-1',updates:{company:'Updated',columnId:'col-3'}});
 assert.equal(s.board.cards['card-1'].columnId,'col-3');assert(!s.board.columns[0].cardIds.includes('card-1'));validateBoard(s.board);
 const undone=reduce(s,{type:'UNDO'});assert.deepEqual(undone.board.cards,before.board.cards);assert.deepEqual(undone.board.columns,before.board.columns);
 assert.deepEqual(reduce(undone,{type:'REDO'}).board.cards,s.board.cards);
});
test('cross-column move preserves consistent references',()=>{const s=reduce(initial(),{type:'MOVE_CARD',cardId:'card-1',sourceColId:'col-1',targetColId:'col-2'});validateBoard(s.board);assert.equal(s.board.columns[1].cardIds.length,3);});
test('column deletion removes its cards and undo restores them',()=>{const s=reduce(initial(),{type:'DELETE_COLUMN',columnId:'col-1'});assert.equal(Object.keys(s.board.cards).length,4);validateBoard(s.board);assert.equal(Object.keys(reduce(s,{type:'UNDO'}).board.cards).length,7);});
test('invalid target cannot create an orphan card',()=>{const s=initial();assert.equal(reduce(s,{type:'ADD_CARD',columnId:'missing',cardData:{}}),s);});
test('malformed and unsafe imports are rejected',()=>{for(const change of [b=>b.columns[0].cardIds.push('card-1'),b=>b.cards['card-1'].columnId='missing',b=>b.cards['card-1'].link='javascript:alert(1)',b=>b.cards['card-1'].labels=null,b=>b.columns[0].wipLimit=-1]){const b=structuredClone(seedData);change(b);assert.throws(()=>validateBoard(b));}});
test('reset remains undoable',()=>{const s=reduce(initial(),{type:'DELETE_COLUMN',columnId:'col-1'});const reset=reduce(s,{type:'RESET_BOARD'});assert.equal(reset.board.columns.length,4);assert.equal(reduce(reset,{type:'UNDO'}).board.columns.length,3);});
