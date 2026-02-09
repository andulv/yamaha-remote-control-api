#!/usr/bin/env -S gjs -m
// NOTE: This example requires GJS runtime (uses gi:// imports for stdin/mainloop)
import { createYamahaReceiverApi } from '../dist/index.js';

/**
 * Yamaha API Core - Interactive Menu-Based Console Application
 * 
 * Dynamically build menus from the API object structure.
 * Navigate and call functions interactively.
 * 
 * This sample imports the ACTUAL api-core implementation (not reimplemented).
 */

// @ts-ignore - GJS imports
const System = imports.system;
// @ts-ignore - GJS imports
const GLib = imports.gi.GLib;
// @ts-ignore - GJS imports
const Gio = imports.gi.Gio;
// @ts-ignore - GJS imports
const GioUnix = imports.gi.GioUnix;

const host = '192.168.50.130';

// Inline Soup transport (GJS-specific)
// @ts-ignore - GJS imports
imports.gi.versions.Soup = '3.0';
// @ts-ignore - GJS imports
const Soup = imports.gi.Soup;
const transport = {
    postXml(xmlBody: string): Promise<string> {
        return new Promise((resolve, reject) => {
            const session = new Soup.Session();
            const message = new Soup.Message({
                method: 'POST',
                uri: GLib.Uri.parse(`http://${host}/YamahaRemoteControl/ctrl`, GLib.UriFlags.NONE),
            });
            message.set_request_body_from_bytes(
                'application/x-www-form-urlencoded',
                GLib.Bytes.new(new Uint8Array(xmlBody.split('').map((c: string) => c.charCodeAt(0))))
            );
            session.send_and_read_async(message, GLib.PRIORITY_DEFAULT, null, (_session: any, result: any) => {
                try {
                    const bytes = _session.send_and_read_finish(result);
                    const responseXml = new TextDecoder().decode(bytes.get_data());
                    resolve(responseXml);
                } catch (e: any) {
                    reject(e);
                }
            });
        });
    }
};

const api = createYamahaReceiverApi(transport);

// ============ Input Reading ============

const textDecoder = new TextDecoder();
const stdinStream = new Gio.DataInputStream({
    base_stream: new GioUnix.InputStream({ fd: 0, close_fd: false }),
});

function readln(): string {
    const [line] = stdinStream.read_line(null);
    if (line === null) return '';
    if (line instanceof Uint8Array) {
        return textDecoder.decode(line).trim();
    }
    return '';
}

// ============ Type Checking ============

function isFunction(obj: any): boolean {
    return typeof obj === 'function';
}

function isObject(obj: any): boolean {
    return typeof obj === 'object' && obj !== null;
}

function getKeys(obj: any): string[] {
    const keys: string[] = [];
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            keys.push(key);
        }
    }
    return keys;
}

// ============ Menu Navigation ============

async function navigateMenu(obj: any, breadcrumb: string[]): Promise<boolean> {
    while (true) {
        const keys = getKeys(obj);
        const title = breadcrumb.length === 0 ? 'Main Menu' : breadcrumb.join(' > ');

        console.log('\n========== ' + title + ' ==========');
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            const item = obj[key];
            const isFunc = isFunction(item);
            const icon = isFunc ? '⚙️' : '📁';
            console.log('  ' + (i + 1) + '. ' + icon + ' ' + key);
        }
        console.log('  0. ⬅️  Back');
        console.log('  Q. Exit\n');

        // Read user input
        const input = readln();

        if (input.toUpperCase() === 'Q') {
            console.log('Goodbye!');
            return false;
        }

        if (input === '0') {
            return true;
        }

        const index = parseInt(input) - 1;
        if (index < 0 || index >= keys.length) {
            console.log('Invalid selection');
            continue;
        }

        const key = keys[index];
        const item = obj[key];

        if (isFunction(item)) {
            console.log('\n⚙️ Executing function: ' + key);
            
            // Get function parameters
            const funcStr = item.toString();
            const paramsMatch = funcStr.match(/\(([^)]*)\)/);
            const paramsStr = paramsMatch ? paramsMatch[1].trim() : '';
            const params = paramsStr ? paramsStr.split(',').map((p: string) => p.trim()) : [];
            
            if (params.length === 0) {
                console.log('  No parameters needed');
                console.log('  Press Enter to execute, type "back" to go back');
                const input = readln();
                if (input.toLowerCase() === 'back') {
                    continue;
                }
                console.log('  📡 Calling: ' + key + '()');
                try {
                    const result = await item();
                    console.log('  ✅ Result: ' + JSON.stringify(result));
                } catch (e: any) {
                    console.log('  ❌ Error: ' + (e?.message || e));
                }
            } else {
                const values: any[] = [];
                let cancelled = false;
                for (const param of params) {
                    let paramDisplay = param;
                    let isRequired = true;
                    
                    // Check if param has default value (ends with = something)
                    if (param.includes('=')) {
                        const [name, _defaultVal] = param.split('=').map((p: string) => p.trim());
                        paramDisplay = name;
                        isRequired = false;
                    }
                    
                    while (true) {
                        console.log('  ' + paramDisplay + (isRequired ? ' (Required)' : ' (default: ' + param.split('=')[1]?.trim() + ')') + ': ');
                        const val = readln();
                        
                        if (val.toLowerCase() === 'back') {
                            cancelled = true;
                            break;
                        }
                        
                        if (val === '' && !isRequired) {
                            // Use default value
                            values.push(param.split('=')[1]?.trim());
                            break;
                        } else if (val === '' && isRequired) {
                            console.log('    ⚠️ Required parameter - please enter a value');
                            continue;
                        } else {
                            values.push(val);
                            break;
                        }
                    }
                    
                    if (cancelled) break;
                }
                
                if (!cancelled) {
                    console.log('  📡 Calling: ' + key + '(' + values.join(', ') + ')');
                    try {
                        const result = await item(...values);
                        console.log('  ✅ Result: ' + JSON.stringify(result));
                    } catch (e: any) {
                        console.log('  ❌ Error: ' + (e?.message || e));
                    }
                }
            }
        } else if (isObject(item)) {
            const continueNav = await navigateMenu(item, [...breadcrumb, key]);
            if (!continueNav) {
                return false;
            }
        }
    }
}

// ============ Main ============

async function main() {
    console.log('\n🎵 Yamaha RX Control - Interactive API Menu');
    console.log('📡 Receiver: ' + host + '\n');

    const continueRunning = await navigateMenu(api, []);
    if (!continueRunning) {
        loop.quit();
    }
}

// GJS needs a MainLoop to keep the process alive for async/await.
// Without it, GJS exits as soon as the synchronous top-level code finishes.
const loop = new GLib.MainLoop(null, false);

main().then(() => {
    loop.quit();
}).catch((e: any) => {
    console.log('Error: ' + e);
    loop.quit();
});

loop.run();
