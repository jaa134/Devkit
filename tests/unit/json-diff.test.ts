import assert from "node:assert/strict";
import test from "node:test";
import { sortedJsonForDiff } from "../../lib/code/format";

test("JSON diff ignores key order and indentation at every depth", () => {
  const left = '{"z":[{"y":2,"x":1},null],"a":{"b":[],"a":{}}}';
  const right = '{\n  "a": { "a": {}, "b": [] }, "z": [ { "x": 1, "y": 2 }, null ]\n}';
  assert.equal(sortedJsonForDiff(left), sortedJsonForDiff(right));
  assert.deepEqual(JSON.parse(sortedJsonForDiff(left)), JSON.parse(left));
});

test("JSON diff keeps array order, keys, types and precision significant", () => {
  for (const [a, b] of [
    ["[1,2]", "[2,1]"],
    ['{"a":null}', "{}"],
    ['{"a":true}', '{"a":"true"}'],
    ['{"a":1,"a":2}', '{"a":2}'],
    ['{"id":9007199254740992}', '{"id":9007199254740993}'],
    ["1e500", "2e500"],
    ['"a  b"', '"a b"'],
  ] as const)
    assert.notEqual(sortedJsonForDiff(a), sortedJsonForDiff(b));
});

test("JSON diff handles escaped strings and special keys, and rejects invalid JSON", () => {
  const json = '{"\\\\":"} \\" { [,]","__proto__":false,"\\u0061":"\\u00e9"}';
  const equivalent = '{"a":"é","__proto__":false,"\\\\":"} \\" { [,]"}';
  assert.equal(sortedJsonForDiff(json), sortedJsonForDiff(equivalent));
  assert.deepEqual(JSON.parse(sortedJsonForDiff(json)), JSON.parse(json));
  assert.throws(() => sortedJsonForDiff('{"broken":[1,]}'), SyntaxError);
});
