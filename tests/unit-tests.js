/**
 * Unit tests for yamaha-api-core
 *
 * Run with:  gjs -m tests/unit-tests.js
 */

import { MarkupXmlParser } from '../dist/xml-parser.js';
import { XCmdPut, escapeXml } from '../dist/xml-command.js';

// ── tiny test harness ──────────────────────────────────────────────
let _passed = 0;
let _failed = 0;
let _currentGroup = '';

function group(name) {
    _currentGroup = name;
    print(`\n── ${name} ──`);
}

function assert(description, condition) {
    if (condition) {
        _passed++;
        print(`  ✓ ${description}`);
    } else {
        _failed++;
        print(`  ✗ FAIL: ${description}`);
    }
}

function assertEq(description, actual, expected) {
    if (actual === expected) {
        _passed++;
        print(`  ✓ ${description}`);
    } else {
        _failed++;
        print(`  ✗ FAIL: ${description}`);
        print(`      expected: ${JSON.stringify(expected)}`);
        print(`      actual:   ${JSON.stringify(actual)}`);
    }
}

function summary() {
    print(`\nSummary: ${_passed} passed, ${_failed} failed in ${_currentGroup || 'all groups'}`);
    if (_failed > 0) {
        throw new Error('Some tests failed');
    }
}

// ── XML fixtures ───────────────────────────────────────────────────

const BASIC_STATUS_XML = `<?xml version="1.0" encoding="utf-8"?>\n<YAMAHA_AV rsp="GET" RC="0">\n  <Main_Zone>\n    <Basic_Status>\n      <Power_Control>\n        <Power>On</Power>\n        <Sleep>Off</Sleep>\n      </Power_Control>\n      <Volume>\n        <Lvl>\n          <Val>-350</Val>\n          <Exp>1</Exp>\n          <Unit>dB</Unit>\n        </Lvl>\n        <Mute>Off</Mute>\n      </Volume>\n      <Input>\n        <Input_Sel>HDMI1</Input_Sel>\n        <Input_Sel_Item_Info>\n          <Param>HDMI1</Param>\n          <RW>RW</RW>\n          <Title>HDMI1</Title>\n        </Input_Sel_Item_Info>\n      </Input>\n      <Surround>\n        <Program_Sel>\n          <Current>\n            <Straight>Off</Straight>\n            <Enhancer>On</Enhancer>\n            <Sound_Program>5ch Stereo</Sound_Program>\n          </Current>\n        </Program_Sel>\n      </Surround>\n    </Basic_Status>\n  </Main_Zone>\n</YAMAHA_AV>`;

// ── tests ──────────────────────────────────────────────────────────

const parser = new MarkupXmlParser();

group('XML parsing with property access');
{
    const basicStatus = parser.parse(BASIC_STATUS_XML);
    assertEq('power', basicStatus.YAMAHA_AV.Main_Zone.Basic_Status.Power_Control.Power, 'On');
    assertEq('input', basicStatus.YAMAHA_AV.Main_Zone.Basic_Status.Input.Input_Sel, 'HDMI1');
    assertEq('volume val', basicStatus.YAMAHA_AV.Main_Zone.Basic_Status.Volume.Lvl.Val, '-350');
    assertEq('volume exp', basicStatus.YAMAHA_AV.Main_Zone.Basic_Status.Volume.Lvl.Exp, '1');
    assertEq('mute', basicStatus.YAMAHA_AV.Main_Zone.Basic_Status.Volume.Mute, 'Off');
    assertEq('sound program', basicStatus.YAMAHA_AV.Main_Zone.Basic_Status.Surround.Program_Sel.Current.Sound_Program, '5ch Stereo');
    // Missing path returns undefined (not null, but falsy)
    assert('missing path is falsy', !basicStatus.YAMAHA_AV.Main_Zone.Basic_Status.NonExistent);

    // Test with minimal XML
    const minimal = parser.parse('<Root><A><B>hello</B></A></Root>');
    assertEq('minimal xml', minimal.Root.A.B, 'hello');

    // Empty case
    const empty = parser.parse('');
    assert('empty xml is falsy', !empty.YAMAHA_AV);
}

group('XCmdPut — simple string value');
{
    const cmd = new XCmdPut('Main_Zone,Volume,Mute', 'On');
    assertEq(
        'mute xml',
        cmd.toXmlString(),
        '<YAMAHA_AV cmd="PUT"><Main_Zone><Volume><Mute>On</Mute></Volume></Main_Zone></YAMAHA_AV>'
    );
}

group('XCmdPut — object value');
{
    const cmd = new XCmdPut('Main_Zone,Volume,Lvl', { Val: -350, Exp: 1, Unit: 'dB' });
    assertEq(
        'volume xml',
        cmd.toXmlString(),
        '<YAMAHA_AV cmd="PUT"><Main_Zone><Volume><Lvl><Val>-350</Val><Exp>1</Exp><Unit>dB</Unit></Lvl></Volume></Main_Zone></YAMAHA_AV>'
    );
}

group('escapeXml');
{
    assertEq('ampersand', escapeXml('A&B'), 'A&amp;B');
    assertEq('angle brackets', escapeXml('<tag>'), '&lt;tag&gt;');
    assertEq('quotes', escapeXml('"hello"'), '&quot;hello&quot;');
    assertEq('null becomes empty', escapeXml(null), '');
}

summary();
