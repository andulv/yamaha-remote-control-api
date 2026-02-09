/**
 * XML Parser for Yamaha receiver responses.
 *
 * Converts XML into plain JavaScript objects with proper nesting and text content.
 * Attributes are stored with a leading '@' prefix.
 * No external dependencies — pure JavaScript.
 */

export type XmlObject = Record<string, any>;

export interface XmlParser {
    parse(xmlString: string): XmlObject;
}

/**
 * XML parser using simple recursive descent parsing.
 * Converts XML into plain JavaScript objects with proper nesting and text content.
 * Attributes are stored with a leading '@' prefix.
 */
export class MarkupXmlParser implements XmlParser {
    parse(xmlString: string): XmlObject {
        const root: XmlObject = {};
        let pos = 0;

        const skipWhitespaceAndComments = () => {
            while (pos < xmlString.length) {
                // Skip whitespace
                while (pos < xmlString.length && /\s/.test(xmlString[pos])) {
                    pos++;
                }
                // Skip XML declaration
                if (xmlString.substring(pos, pos + 5) === '<?xml') {
                    pos = xmlString.indexOf('?>', pos) + 2;
                } else if (xmlString.substring(pos, pos + 4) === '<!--') {
                    // Skip comments
                    pos = xmlString.indexOf('-->', pos) + 3;
                } else {
                    break;
                }
            }
        };

        const parseAttributes = (tagEnd: number): [Record<string, string>, number] => {
            const attrs: Record<string, string> = {};
            let i = tagEnd;

            // Skip to first attribute or '>' or '/>'
            while (i < xmlString.length && /\s/.test(xmlString[i])) {
                i++;
            }

            // Parse attributes
            while (i < xmlString.length && xmlString[i] !== '>' && !(xmlString[i] === '/' && xmlString[i + 1] === '>')) {
                // Skip whitespace
                while (i < xmlString.length && /\s/.test(xmlString[i])) {
                    i++;
                }

                if (xmlString[i] === '>' || (xmlString[i] === '/' && xmlString[i + 1] === '>')) {
                    break;
                }

                // Read attribute name
                let attrNameEnd = i;
                while (attrNameEnd < xmlString.length && xmlString[attrNameEnd] !== '=' && xmlString[attrNameEnd] !== '>' && !/\s/.test(xmlString[attrNameEnd])) {
                    attrNameEnd++;
                }
                const attrName = xmlString.substring(i, attrNameEnd);
                i = attrNameEnd;

                // Skip whitespace and '='
                while (i < xmlString.length && /[\s=]/.test(xmlString[i])) {
                    i++;
                }

                // Read attribute value
                if (xmlString[i] === '"' || xmlString[i] === "'") {
                    const quote = xmlString[i];
                    i++;
                    let attrValueEnd = i;
                    while (attrValueEnd < xmlString.length && xmlString[attrValueEnd] !== quote) {
                        attrValueEnd++;
                    }
                    const attrValue = xmlString.substring(i, attrValueEnd);
                    attrs[attrName] = attrValue;
                    i = attrValueEnd + 1;
                }
            }

            return [attrs, i];
        };

        const parseValue = (): [string, any] | null => {
            skipWhitespaceAndComments();

            if (xmlString[pos] !== '<') {
                return null;
            }

            if (xmlString[pos + 1] === '/') {
                // Closing tag - let parent handle
                return null;
            }

            pos++; // skip '<'

            // Read tag name
            let tagEnd = pos;
            while (tagEnd < xmlString.length && xmlString[tagEnd] !== '>' && xmlString[tagEnd] !== ' ' && xmlString[tagEnd] !== '/') {
                tagEnd++;
            }

            const tagName = xmlString.substring(pos, tagEnd);
            pos = tagEnd;

            // Parse attributes
            const [attributes, afterAttrs] = parseAttributes(pos);
            pos = afterAttrs;

            // Find '>' or '/>'
            let isSelfClosing = false;
            while (pos < xmlString.length && xmlString[pos] !== '>') {
                if (xmlString[pos] === '/' && xmlString[pos + 1] === '>') {
                    isSelfClosing = true;
                    pos += 2;
                    break;
                }
                pos++;
            }

            if (!isSelfClosing && xmlString[pos] === '>') {
                pos++;
            }

            if (isSelfClosing) {
                return [tagName, attributes];
            }

            // Parse children
            const obj: XmlObject = { ...attributes };
            let textContent = '';

            while (pos < xmlString.length) {
                if (xmlString[pos] === '<' && xmlString[pos + 1] === '/') {
                    // Closing tag
                    pos += 2; // skip '</'
                    while (pos < xmlString.length && xmlString[pos] !== '>') {
                        pos++;
                    }
                    pos++; // skip '>'
                    break;
                } else if (xmlString[pos] === '<') {
                    // Child element
                    const child = parseValue();
                    if (child) {
                        const [childName, childValue] = child;
                        if (!obj[childName]) {
                            obj[childName] = childValue;
                        } else if (Array.isArray(obj[childName])) {
                            obj[childName].push(childValue);
                        } else {
                            obj[childName] = [obj[childName], childValue];
                        }
                    }
                } else {
                    // Text content
                    let textEnd = pos;
                    while (textEnd < xmlString.length && xmlString[textEnd] !== '<') {
                        textEnd++;
                    }
                    textContent += xmlString.substring(pos, textEnd);
                    pos = textEnd;
                }
            }

            // If no children (other than attributes), return text; otherwise return object
            const childCount = Object.keys(obj).filter(k => !Object.keys(attributes).includes(k)).length;
            if (childCount === 0) {
                if (textContent.trim()) {
                    return [tagName, textContent.trim()];
                }
                return [tagName, attributes];
            }

            return [tagName, obj];
        };

        // Parse root element(s)
        let result: [string, any] | null;
        while ((result = parseValue())) {
            const [tagName, value] = result;
            if (!root[tagName]) {
                root[tagName] = value;
            } else if (Array.isArray(root[tagName])) {
                root[tagName].push(value);
            } else {
                root[tagName] = [root[tagName], value];
            }
        }

        return root;
    }
}
