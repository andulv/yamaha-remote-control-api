/**
 * XmlTransport — abstraction for sending XML to a Yamaha receiver.
 *
 * The core package is transport-agnostic. Consumers provide an implementation
 * of this interface. For GJS, see `soupTransport.ts` in yamaha-rx-control.
 * For Node.js, you could implement this with `fetch` or `http`.
 */
export interface XmlTransport {
    /** Send an XML body string and return the raw XML response string. */
    postXml(xmlBody: string): Promise<string>;
}
