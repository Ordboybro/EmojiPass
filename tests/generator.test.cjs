const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");

const source = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
const bootstrap = source.lastIndexOf("\nloadSettings();");
assert.ok(bootstrap > 0, "Application initialization boundary must exist");

function load(crypto = webcrypto) {
    const nodes = new Map();
    const context = vm.createContext({
        document: {
            querySelector(selector) {
                if (!nodes.has(selector)) nodes.set(selector, { addEventListener() {} });
                return nodes.get(selector);
            },
            addEventListener() {}
        },
        window: { crypto }
    });
    vm.runInContext(source.slice(0, bootstrap), context);
    return (code) => vm.runInContext(code, context);
}

test("all selected categories are represented, with ambiguous characters excluded", () => {
    const run = load();
    run("lengthSlider.value = '32'; uppercase.checked = lowercase.checked = numbers.checked = symbols.checked = excludeAmbiguous.checked = true;");
    for (let i = 0; i < 40; i++) {
        const password = run("createPassword()");
        assert.equal(password.length, 32);
        assert.match(password, /[A-Z]/);
        assert.match(password, /[a-z]/);
        assert.match(password, /[0-9]/);
        assert.match(password, /[^a-zA-Z0-9]/);
        assert.doesNotMatch(password, /[Il1O0]/);
    }
});

test("emoji entropy uses generated token count, not UTF-16 code units", () => {
    const run = load({ getRandomValues(array) { array[0] = 0; return array; } });
    run("lengthSlider.value = '6'; emojiMode.checked = true;");
    const password = run("createPassword()");
    assert.equal(password, "😎".repeat(6));
    assert.equal(run("calculateEntropy(createPassword())"), Math.floor(6 * Math.log2(24)));
});

test("random index uses rejection sampling and validates bounds", () => {
    let calls = 0;
    const run = load({ getRandomValues(array) {
        array[0] = calls++ === 0 ? 0xffffffff : 5;
        return array;
    } });
    assert.equal(run("getRandomIndex(3)"), 2);
    assert.equal(calls, 2);
    assert.throws(() => run("getRandomIndex(0)"), /Invalid random range/);
    assert.throws(() => run("getRandomIndex(0x100000001)"), /Invalid random range/);
});

test("invalid settings and missing secure randomness fail closed", () => {
    const run = load();
    run("lengthSlider.value = '6';");
    assert.throws(() => run("createPassword()"), /Select at least one/);
    run("lowercase.checked = true; lengthSlider.value = '65';");
    assert.throws(() => run("createPassword()"), /Password length/);
    const unsupported = load({});
    assert.throws(() => unsupported("getRandomIndex(3)"), /Secure random generation/);
});
