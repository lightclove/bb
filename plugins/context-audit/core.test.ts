import {test,expect} from 'bun:test';import {usagePercent,countTypes} from './core';
test('unknown and invalid limits remain unavailable',()=>{expect(usagePercent(null,100)).toBeNull();expect(usagePercent(10,0)).toBeNull();expect(usagePercent(NaN,100)).toBeNull();expect(usagePercent(75,100)).toBe(75);});
test('counts event types without content',()=>{expect(countTypes([{type:'synthetic'},{type:'synthetic'},{type:'other'}])).toEqual([{type:'synthetic',count:2},{type:'other',count:1}]);});
