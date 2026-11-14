import test from 'node:test';
import assert from 'node:assert/strict';
import {mineEntrances} from '../src/blueprints/mine-entrances.js';
import {assetInMode,pathInMode} from '../src/blueprints/project-mode.js';
import {newProject,parseProject} from '../src/blueprints/model.js';
test('mine entrances and relief are available in both modes and survive saving',()=>{
  for(const mode of ['construction','colony']) {
    for(const type of ['cliff','talus','canyon']) assert.equal(pathInMode({mode},type),true);
    for(const [asset,v] of Object.entries(mineEntrances)) {
      assert.equal(assetInMode({mode},asset),true);
      const element={id:asset,kind:'asset',asset,x:10,y:10,w:v.w,h:v.h,rotation:90};
      const p=parseProject(JSON.stringify({...newProject(),mode,elements:[element]}));
      assert.deepEqual(p.elements[0],element);
    }
  }
});

