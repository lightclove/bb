import {test,expect} from 'bun:test';
import {warningLevel,isFilesShortcut} from './controls';
test('warning boundaries',()=>{expect(warningLevel(74,100)).toBe(0);expect(warningLevel(75,100)).toBe(75);expect(warningLevel(89,100)).toBe(75);expect(warningLevel(90,100)).toBe(90);});
test('unknown usage never presented as high usage',()=>{expect(warningLevel(null,100)).toBe(0);expect(warningLevel(100,null)).toBe(0);expect(warningLevel(10,0)).toBe(0);expect(warningLevel(NaN,100)).toBe(0);});
const key={repeat:false,ctrlKey:true,altKey:false,shiftKey:false,metaKey:false,code:'KeyB'};
test('Ctrl+B is layout independent',()=>expect(isFilesShortcut(key)).toBe(true));
test('do not capture other shortcuts or repeated key',()=>{for(const patch of [{repeat:true},{ctrlKey:false},{altKey:true},{shiftKey:true},{metaKey:true},{code:'KeyP'}])expect(isFilesShortcut({...key,...patch})).toBe(false);});
