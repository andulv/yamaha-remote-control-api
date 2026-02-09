/**
 * XML command builder for the Yamaha receiver XML API.
 *
 * Constructs PUT command XML strings from a comma-separated path
 * and a value (string, number, or key-value object).
 * No external dependencies — pure JavaScript.
 */

export function escapeXml(value: any): string {
    const str = String(value ?? '');
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

type KeyValueObject = Record<string, any>;

export class XCmdPut {
    constructor(public xmlPath: string, public args: number | string | KeyValueObject) {
    }

    public toXmlString(): string {
        const pathParts = this.xmlPath.split(',');
        let xml = `<YAMAHA_AV cmd="PUT">`;
        for (const part of pathParts) {
            xml += `<${part}>`;
        }

        //if args is object, convert to XML elements; if string or number, put directly as text content
        if (typeof this.args === 'object' && !Array.isArray(this.args)) {
            for (const [key, value] of Object.entries(this.args)) {
                xml += `<${key}>${escapeXml(value)}</${key}>`;
            }
        } else {
            xml += escapeXml(this.args);
        }

        for (let i = pathParts.length - 1; i >= 0; i--) {
            xml += `</${pathParts[i]}>`;
        }
        xml += `</YAMAHA_AV>`;
        return xml;
    }
}
