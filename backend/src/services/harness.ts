// Wraps a user's function-style solution (LeetCode style) in a small program that
// reads the test input from stdin, calls the function and prints the result.
// Problems without an entry here are run as plain programs (read stdin, print stdout).

type ArgType = 'json' | 'str' | 'list';
type RetType = 'json' | 'list' | 'float5';

interface Spec {
  fn: string;
  args: ArgType[];
  ret: RetType;
  sortResult?: boolean; // answer may be returned in any order
}

const SPECS: Record<string, Spec> = {
  'two-sum': { fn: 'twoSum', args: ['json', 'json'], ret: 'json', sortResult: true },
  'reverse-linked-list': { fn: 'reverseList', args: ['list'], ret: 'list' },
  'valid-parentheses': { fn: 'isValid', args: ['str'], ret: 'json' },
  'maximum-subarray': { fn: 'maxSubArray', args: ['json'], ret: 'json' },
  'merge-two-sorted-lists': { fn: 'mergeTwoLists', args: ['list', 'list'], ret: 'list' },
  'longest-substring-without-repeating-characters': { fn: 'lengthOfLongestSubstring', args: ['str'], ret: 'json' },
  'median-of-two-sorted-arrays': { fn: 'findMedianSortedArrays', args: ['json', 'json'], ret: 'float5' },
  'container-with-most-water': { fn: 'maxArea', args: ['json'], ret: 'json' },
};

export const JUDGED_LANGUAGES: Record<number, 'javascript' | 'python'> = { 63: 'javascript', 71: 'python' };

const jsArgs = (a: ArgType[]) =>
  a.map((t, i) => (t === 'str' ? `lines[${i}]` : t === 'list' ? `toList(JSON.parse(lines[${i}]))` : `JSON.parse(lines[${i}])`)).join(', ');
const pyArgs = (a: ArgType[]) =>
  a.map((t, i) => (t === 'str' ? `lines[${i}]` : t === 'list' ? `to_list(json.loads(lines[${i}]))` : `json.loads(lines[${i}])`)).join(', ');

function wrapJavaScript(spec: Spec, code: string): string {
  const out =
    spec.ret === 'list' ? 'JSON.stringify(fromList(res))' :
    spec.ret === 'float5' ? 'Number(res).toFixed(5)' :
    spec.sortResult ? 'JSON.stringify(res.slice().sort(function (a, b) { return a - b; }))' :
    'JSON.stringify(res)';
  return `function ListNode(val, next) { this.val = val === undefined ? 0 : val; this.next = next === undefined ? null : next; }
function toList(arr) { var head = null; for (var i = arr.length - 1; i >= 0; i--) head = new ListNode(arr[i], head); return head; }
function fromList(node) { var out = []; var guard = 0; while (node && guard++ < 1000000) { out.push(node.val); node = node.next; } return out; }
${code}
;(function () {
  var lines = require('fs').readFileSync(0, 'utf8').split('\\n').map(function (l) { return l.replace(/\\r$/, ''); });
  var res = ${spec.fn}(${jsArgs(spec.args)});
  console.log(${out});
})();
`;
}

function wrapPython(spec: Spec, code: string): string {
  const out =
    spec.ret === 'list' ? 'json.dumps(from_list(res), separators=(",", ":"))' :
    spec.ret === 'float5' ? '"%.5f" % res' :
    spec.sortResult ? 'json.dumps(sorted(res), separators=(",", ":"))' :
    'json.dumps(res, separators=(",", ":"))';
  return `import sys, json
from typing import *
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
def to_list(arr):
    head = None
    for v in reversed(arr):
        head = ListNode(v, head)
    return head
def from_list(node):
    out = []
    while node is not None:
        out.append(node.val)
        node = node.next
    return out
${code}

if __name__ == "__main__":
    lines = sys.stdin.read().split("\\n")
    lines = [l.rstrip("\\r") for l in lines]
    res = Solution().${spec.fn}(${pyArgs(spec.args)})
    print(${out})
`;
}

export type WrapResult = { ok: true; source: string } | { ok: false; message: string };

export function wrapSource(slug: string | undefined, languageId: number, code: string): WrapResult {
  const spec = slug ? SPECS[slug] : undefined;
  if (!spec) return { ok: true, source: code }; // plain program
  const lang = JUDGED_LANGUAGES[languageId];
  if (!lang) return { ok: false, message: 'This problem can be judged in JavaScript or Python only.' };
  return { ok: true, source: lang === 'javascript' ? wrapJavaScript(spec, code) : wrapPython(spec, code) };
}

export const _SPECS = SPECS;
