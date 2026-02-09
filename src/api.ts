/**
 * Yamaha Receiver API factory — transport-agnostic.
 *
 * Creates a structured API object for controlling Yamaha AV receivers
 * via their XML API. The actual HTTP transport is injected via `XmlTransport`,
 * making this usable from GJS (Soup), Node.js (fetch), or any other runtime.
 */

import type { XmlTransport } from './transport.js';
import type { XmlObject, XmlParser } from './xml-parser.js';
import { MarkupXmlParser } from './xml-parser.js';
import { XCmdPut } from './xml-command.js';

export type YamahaApiCore = ReturnType<typeof createYamahaReceiverApi>;

export function createYamahaReceiverApi(transport: XmlTransport, parser: XmlParser = new MarkupXmlParser()) {

    async function postXmlString(xmlBody: string): Promise<XmlObject> {
        const responseXml = await transport.postXml(xmlBody);
        return parser.parse(responseXml);
    }

    function postXmlCmd(command: XCmdPut): Promise<XmlObject> {
        const xmlBody = command.toXmlString();
        return postXmlString(xmlBody);
    }

    return {
        get: {
            status: function() {
                const statusXml = '<YAMAHA_AV cmd="GET"><Main_Zone><Basic_Status>GetParam</Basic_Status></Main_Zone></YAMAHA_AV>';
                return postXmlString(statusXml);
            },
            inputs: async function() {
                const inputsXml = '<YAMAHA_AV cmd="GET"><Main_Zone><Input>GetParam</Input></Main_Zone></YAMAHA_AV>';
                return postXmlString(inputsXml);
            },
            soundPrograms: async function() {
                const soundXml = '<YAMAHA_AV cmd="GET"><Main_Zone><Surround><Program_Sel>GetParam</Program_Sel></Surround></Main_Zone></YAMAHA_AV>';
                return postXmlString(soundXml);
            },
            systemInfo: async function() {
                const systemXml = '<YAMAHA_AV cmd="GET"><System>GetParam</System></YAMAHA_AV>';
                return postXmlString(systemXml);
            },
            tunerInfo: async function() {
                const tunerXml = '<YAMAHA_AV cmd="GET"><Tuner>GetParam</Tuner></YAMAHA_AV>';
                return postXmlString(tunerXml);
            },
            zone2Status: async function() {
                const zone2Xml = '<YAMAHA_AV cmd="GET"><Zone_2><Basic_Status>GetParam</Basic_Status></Zone_2></YAMAHA_AV>';
                return postXmlString(zone2Xml);
            },
        },
        system: {
            event: async function(value: 'On' | 'Off') { return await postXmlCmd(new XCmdPut('System,Misc,Event,Notice', value)); },
            rename: async function(val: string) { return await postXmlCmd(new XCmdPut('System,Misc,Network,Network_Name', val)); },
            power: async function(value: 'On' | 'Standby') { return await postXmlCmd(new XCmdPut('System,Power_Control,Power', value)); },
            networkStandby: async function(value: 'On' | 'Off') { return await postXmlCmd(new XCmdPut('System,Misc,Network,Network_Standby', value)); },
            dmr: async function(value: 'On' | 'Off') { return await postXmlCmd(new XCmdPut('System,Misc,Network,DMC_Control', value)); },
            partyMode: async function(value: 'On' | 'Off') { return await postXmlCmd(new XCmdPut('System,Party_Mode,Mode', value)); },
            partyVolumeLevel: async function(value: 'Up' | 'Down') { return await postXmlCmd(new XCmdPut('System,Party_Mode,Volume,Lvl', value)); },
            partyVolumeMute: async function(value: 'On' | 'Off') { return await postXmlCmd(new XCmdPut('System,Party_Mode,Volume,Mute', value)); },
        },
        mainZone: {
            setup: {
                tone: {
                    bass: async function(val: number, exp: number = 1, unit: string = 'dB') {
                        return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,Tone,Bass', { "Val": val, "Exp": exp, "Unit": unit }));
                    },
                    treble: async function(val: number, exp: number = 1, unit: string = 'dB') {
                        return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,Tone,Treble', { "Val": val, "Exp": exp, "Unit": unit }));
                    },
                },
                surround: {
                    program: async function(val: string) {
                        return await postXmlCmd(new XCmdPut('Main_Zone,Surround,Program_Sel,Current,Sound_Program', val));
                    },
                    straight: async function(val: string) {
                        return await postXmlCmd(new XCmdPut('Main_Zone,Surround,Program_Sel,Current,Straight', val));
                    },
                    enhancer: async function(val: string) {
                        return await postXmlCmd(new XCmdPut('Main_Zone,Surround,Program_Sel,Current,Enhancer', val));
                    },
                },
                hdmiOut: {
                    out1: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,HDMI,Output,OUT_1', val)); },
                    out2: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,HDMI,Output,OUT_2', val)); },
                },
                subwooferTrim: async function(val: number, exp: number = 1, unit: string = 'dB') {
                    return await postXmlCmd(new XCmdPut('Main_Zone,Volume,Subwoofer_Trim', { "Val": val, "Exp": exp, "Unit": unit }));
                },
                adaptiveDrc: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,Adaptive_DRC', val)); },
                cinemaDsp3d: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Surround,_3D_Cinema_DSP', val)); },
                dialogueLift: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,Dialogue_Adjust,Dialogue_Lift', val)); },
                dialogueLevel: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,Dialogue_Adjust,Dialogue_Lvl', val)); },
                pureDirect: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Sound_Video,Pure_Direct,Mode', val)); },
            },
            volume: {
                level: async function(val: number, exp: number = 1, unit: string = 'dB') {
                    return await postXmlCmd(new XCmdPut('Main_Zone,Volume,Lvl', { "Val": val, "Exp": exp, "Unit": unit }));
                },
                mute: async function(value: 'On' | 'Off') { return await postXmlCmd(new XCmdPut('Main_Zone,Volume,Mute', value)); },
            },
            power: {
                set: async function(value: 'On' | 'Standby') { return await postXmlCmd(new XCmdPut('Main_Zone,Power_Control,Power', value)); },
                sleep: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Power_Control,Sleep', val)); },
            },
            playControl: {
                play: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Play_Control,Playback', 'Play')); },
                pause: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Play_Control,Playback', 'Pause')); },
                stop: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Play_Control,Playback', 'Stop')); },
                skipForward: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Play_Control,Skip', 'Next')); },
                skipReverse: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Play_Control,Skip', 'Previous')); },
            },
            listControl: {
                cursorUp: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Cursor', 'Up')); },
                cursorDown: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Cursor', 'Down')); },
                cursorLeft: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Cursor', 'Left')); },
                cursorRight: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Cursor', 'Right')); },
                cursorReturn: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Cursor', 'Return')); },
                cursorSelect: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Cursor', 'Sel')); },
                cursorHome: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Cursor', 'Home')); },
                menuOnScreen: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Menu_Control', 'On Screen')); },
                menuTopMenu: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Menu_Control', 'Top Menu')); },
                menuMenu: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Menu_Control', 'Menu')); },
                menuOption: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Menu_Control', 'Option')); },
                menuDisplay: async function() { return await postXmlCmd(new XCmdPut('Main_Zone,Cursor_Control,Menu_Control', 'Display')); },
            },
            rename: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Config,Name,Zone', val)); },
            input: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Input,Input_Sel', val)); },
            scene: async function(val: string) { return await postXmlCmd(new XCmdPut('Main_Zone,Scene,Scene_Sel', val)); },
        },
        zone2: {
            volume: {
                level: async function(val: number, exp: number = 1, unit: string = 'dB') {
                    return await postXmlCmd(new XCmdPut('Zone_2,Volume,Lvl', { val, exp, unit }));
                },
                mute: async function(value: 'On' | 'Off') { return await postXmlCmd(new XCmdPut('Zone_2,Volume,Mute', value)); },
            },
            power: {
                set: async function(value: 'On' | 'Standby') { return await postXmlCmd(new XCmdPut('Zone_2,Power_Control,Power', value)); },
                sleep: async function(val: string) { return await postXmlCmd(new XCmdPut('Zone_2,Power_Control,Sleep', val)); },
            },
            playControl: {
                play: async function() { return await postXmlCmd(new XCmdPut('Zone_2,Play_Control,Playback', 'Play')); },
                pause: async function() { return await postXmlCmd(new XCmdPut('Zone_2,Play_Control,Playback', 'Pause')); },
                stop: async function() { return await postXmlCmd(new XCmdPut('Zone_2,Play_Control,Playback', 'Stop')); },
                skipForward: async function() { return await postXmlCmd(new XCmdPut('Zone_2,Play_Control,Skip', 'Next')); },
                skipReverse: async function() { return await postXmlCmd(new XCmdPut('Zone_2,Play_Control,Skip', 'Previous')); },
            },
            rename: async function(val: string) { return await postXmlCmd(new XCmdPut('Zone_2,Config,Name,Zone', val)); },
            input: async function(val: string) { return await postXmlCmd(new XCmdPut('Zone_2,Input,Input_Sel', val)); },
        },
        tuner: {
            frequencyAmAutoUp: async function(val: number) { return await postXmlCmd(new XCmdPut('Tuner,Play_Control,Tuning,Freq,AM,Val', val)); },
            frequencyAmAutoDown: async function(val: number) { return await postXmlCmd(new XCmdPut('Tuner,Play_Control,Tuning,Freq,AM,Val', val)); },
            frequencyFmAutoUp: async function(val: number) { return await postXmlCmd(new XCmdPut('Tuner,Play_Control,Tuning,Freq,FM,Val', val)); },
            frequencyFmAutoDown: async function(val: number) { return await postXmlCmd(new XCmdPut('Tuner,Play_Control,Tuning,Freq,FM,Val', val)); },
            presetUp: async function(val: number) { return await postXmlCmd(new XCmdPut('Tuner,Play_Control,Preset,Preset_Sel', val)); },
            presetDown: async function(val: number) { return await postXmlCmd(new XCmdPut('Tuner,Play_Control,Preset,Preset_Sel', val)); },
            band: async function(value: 'AM' | 'FM') { return await postXmlCmd(new XCmdPut('Tuner,Play_Control,Tuning,Band', value)); },
        },
        airplay: {
            play: async function() { return await postXmlCmd(new XCmdPut('AirPlay,Play_Control,Playback', 'Play')); },
            pause: async function() { return await postXmlCmd(new XCmdPut('AirPlay,Play_Control,Playback', 'Pause')); },
            skipForward: async function() { return await postXmlCmd(new XCmdPut('AirPlay,Play_Control,Skip', 'Next')); },
            skipReverse: async function() { return await postXmlCmd(new XCmdPut('AirPlay,Play_Control,Skip', 'Previous')); },
        },
        spotify: {
            play: async function() { return await postXmlCmd(new XCmdPut('Spotify,Play_Control,Playback', 'Play')); },
            pause: async function() { return await postXmlCmd(new XCmdPut('Spotify,Play_Control,Playback', 'Pause')); },
            skipForward: async function() { return await postXmlCmd(new XCmdPut('Spotify,Play_Control,Skip', 'Next')); },
            skipReverse: async function() { return await postXmlCmd(new XCmdPut('Spotify,Play_Control,Skip', 'Previous')); },
        },
        ipodUsb: {
            playControl: {
                play: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Playback', 'Play')); },
                pause: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Playback', 'Pause')); },
                stop: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Playback', 'Stop')); },
                skipForward: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Skip', 'Next')); },
                skipReverse: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Skip', 'Previous')); },
                repeatOff: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Play_Mode,Repeat', 'Off')); },
                repeatOne: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Play_Mode,Repeat', 'One')); },
                repeatAll: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Play_Mode,Repeat', 'All')); },
                shuffleOff: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Play_Mode,Shuffle', 'Off')); },
                shuffleSongs: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Play_Mode,Shuffle', 'Songs')); },
                shuffleAlbums: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,Play_Control,Play_Mode,Shuffle', 'Albums')); },
            },
            listControl: {
                directSelect: async function(val: number) { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Direct_Sel', val)); },
                cursorUp: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Cursor', 'Up')); },
                cursorDown: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Cursor', 'Down')); },
                cursorLeft: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Cursor', 'Left')); },
                cursorSelect: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Cursor', 'Sel')); },
                cursorHome: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Cursor', 'Home')); },
                jumpLine: async function(val: number) { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Jump_Line', val)); },
                pageUp: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Page', 'Up')); },
                pageDown: async function() { return await postXmlCmd(new XCmdPut('iPod_USB,List_Control,Page', 'Down')); },
            },
        },
        usb: {
            playControl: {
                play: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Playback', 'Play')); },
                pause: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Playback', 'Pause')); },
                stop: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Playback', 'Stop')); },
                skipForward: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Skip', 'Next')); },
                skipReverse: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Skip', 'Previous')); },
                repeatOff: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Play_Mode,Repeat', 'Off')); },
                repeatOne: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Play_Mode,Repeat', 'One')); },
                repeatAll: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Play_Mode,Repeat', 'All')); },
                shuffleOff: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Play_Mode,Shuffle', 'Off')); },
                shuffleOn: async function() { return await postXmlCmd(new XCmdPut('USB,Play_Control,Play_Mode,Shuffle', 'On')); },
            },
            listControl: {
                directSelect: async function(val: number) { return await postXmlCmd(new XCmdPut('USB,List_Control,Direct_Sel', val)); },
                cursorUp: async function() { return await postXmlCmd(new XCmdPut('USB,List_Control,Cursor', 'Up')); },
                cursorDown: async function() { return await postXmlCmd(new XCmdPut('USB,List_Control,Cursor', 'Down')); },
                cursorLeft: async function() { return await postXmlCmd(new XCmdPut('USB,List_Control,Cursor', 'Left')); },
                cursorSelect: async function() { return await postXmlCmd(new XCmdPut('USB,List_Control,Cursor', 'Sel')); },
                cursorHome: async function() { return await postXmlCmd(new XCmdPut('USB,List_Control,Cursor', 'Home')); },
                jumpLine: async function(val: number) { return await postXmlCmd(new XCmdPut('USB,List_Control,Jump_Line', val)); },
                pageUp: async function() { return await postXmlCmd(new XCmdPut('USB,List_Control,Page', 'Up')); },
                pageDown: async function() { return await postXmlCmd(new XCmdPut('USB,List_Control,Page', 'Down')); },
            },
        },
        netRadio: {
            play: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,Play_Control,Playback', 'Play')); },
            stop: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,Play_Control,Playback', 'Stop')); },
            directSelect: async function(val: number) { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Direct_Sel', val)); },
            cursorUp: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Cursor', 'Up')); },
            cursorDown: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Cursor', 'Down')); },
            cursorLeft: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Cursor', 'Left')); },
            cursorSelect: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Cursor', 'Sel')); },
            cursorHome: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Cursor', 'Home')); },
            jumpLine: async function(val: number) { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Jump_Line', val)); },
            pageUp: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Page', 'Up')); },
            pageDown: async function() { return await postXmlCmd(new XCmdPut('NET_RADIO,List_Control,Page', 'Down')); },
        },
        dlna: {
            playControl: {
                play: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Playback', 'Play')); },
                pause: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Playback', 'Pause')); },
                stop: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Playback', 'Stop')); },
                skipForward: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Skip', 'Next')); },
                skipReverse: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Skip', 'Previous')); },
                repeatOff: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Play_Mode,Repeat', 'Off')); },
                repeatOne: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Play_Mode,Repeat', 'One')); },
                repeatAll: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Play_Mode,Repeat', 'All')); },
                shuffleOff: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Play_Mode,Shuffle', 'Off')); },
                shuffleOn: async function() { return await postXmlCmd(new XCmdPut('SERVER,Play_Control,Play_Mode,Shuffle', 'On')); },
            },
            listControl: {
                directSelect: async function(val: number) { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Direct_Sel', val)); },
                cursorUp: async function() { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Cursor', 'Up')); },
                cursorDown: async function() { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Cursor', 'Down')); },
                cursorLeft: async function() { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Cursor', 'Left')); },
                cursorSelect: async function() { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Cursor', 'Sel')); },
                cursorHome: async function() { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Cursor', 'Home')); },
                jumpLine: async function(val: number) { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Jump_Line', val)); },
                pageUp: async function() { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Page', 'Up')); },
                pageDown: async function() { return await postXmlCmd(new XCmdPut('SERVER,List_Control,Page', 'Down')); },
            },
        },
        napster: {
            playControl: {
                play: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Playback', 'Play')); },
                pause: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Playback', 'Pause')); },
                stop: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Playback', 'Stop')); },
                skipForward: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Skip', 'Next')); },
                skipReverse: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Skip', 'Previous')); },
                repeatOff: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Play_Mode,Repeat', 'Off')); },
                repeatOne: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Play_Mode,Repeat', 'One')); },
                repeatAll: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Play_Mode,Repeat', 'All')); },
                shuffleOff: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Play_Mode,Shuffle', 'Off')); },
                shuffleOn: async function() { return await postXmlCmd(new XCmdPut('Napster,Play_Control,Play_Mode,Shuffle', 'On')); },
            },
            listControl: {
                directSelect: async function(val: number) { return await postXmlCmd(new XCmdPut('Napster,List_Control,Direct_Sel', val)); },
                directSelectWithKeyword: async function(val: number, keyword: string) { return await postXmlCmd(new XCmdPut('Napster,List_Control,Direct_Sel_with_Keyword', { "Val": val, "Keyword": keyword })); },
                cursorUp: async function() { return await postXmlCmd(new XCmdPut('Napster,List_Control,Cursor', 'Up')); },
                cursorDown: async function() { return await postXmlCmd(new XCmdPut('Napster,List_Control,Cursor', 'Down')); },
                cursorLeft: async function() { return await postXmlCmd(new XCmdPut('Napster,List_Control,Cursor', 'Left')); },
                cursorSelect: async function() { return await postXmlCmd(new XCmdPut('Napster,List_Control,Cursor', 'Sel')); },
                cursorHome: async function() { return await postXmlCmd(new XCmdPut('Napster,List_Control,Cursor', 'Home')); },
                jumpLine: async function(val: number) { return await postXmlCmd(new XCmdPut('Napster,List_Control,Jump_Line', val)); },
                pageUp: async function() { return await postXmlCmd(new XCmdPut('Napster,List_Control,Page', 'Up')); },
                pageDown: async function() { return await postXmlCmd(new XCmdPut('Napster,List_Control,Page', 'Down')); },
            },
        },
    };
}
