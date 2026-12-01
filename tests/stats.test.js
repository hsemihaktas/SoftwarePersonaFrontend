import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateStats } from '../src/utils/stats.js';
import { seedData } from '../src/utils/seedData.js';
import { boardReducer, createInitialState } from '../src/utils/boardReducer.js';
test('demo statistics match hand-calculated totals and distributions',()=>{
 const s=calculateStats(seedData);
 assert.deepEqual([s.total,s.active,s.offered,s.conversionRate],[7,6,1,14]);
 assert.deepEqual(s.colData.map(c=>c.count),[3,2,1,1]);
 assert.deepEqual(s.priorityData.map(c=>c.value),[3,2,2]);
});
test('moving to offer updates conversion and undo restores it',()=>{
 const state=boardReducer(createInitialState(structuredClone(seedData)),{type:'MOVE_CARD',cardId:'card-1',sourceColId:'col-1',targetColId:'col-3'});
 assert.equal(calculateStats(state.board).conversionRate,29);
 assert.equal(calculateStats(state.board).offered,2);
 assert.equal(calculateStats(boardReducer(state,{type:'UNDO'}).board).conversionRate,14);
});
test('renaming stages and adding custom columns do not corrupt active or offer totals',()=>{
 const b=structuredClone(seedData);b.columns[2].title='Kabul bekliyor';b.columns[3].title='Olumsuz';b.columns.push({id:'extra',title:'Arşiv',cardIds:[],wipLimit:null});
 assert.deepEqual([calculateStats(b).active,calculateStats(b).offered],[6,1]);
});
test('empty board has zero percentages and no NaN',()=>{
 const s=calculateStats({cards:{},columns:[]});assert.deepEqual([s.total,s.active,s.offered,s.conversionRate],[0,0,0,0]);
});
test('average waiting time uses current stage entry dates',()=>{
 const b=structuredClone(seedData); const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString();};
 b.cards['card-1'].columnEnteredAt=ago(2);b.cards['card-2'].columnEnteredAt=ago(4);b.cards['card-3'].columnEnteredAt=ago(6);
 assert.equal(calculateStats(b).avgDaysData[0].days,4);
});
