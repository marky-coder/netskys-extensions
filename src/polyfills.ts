/* eslint-disable @typescript-eslint/no-explicit-any */
// Paperback's JavaScript runtime has no `atob` (and no Node `Buffer`).
// Newer versions of `entities` (pulled in by cheerio -> htmlparser2) call atob
// while the module loads, so without this every cheerio-based source throws
// before its class exists. That surfaces in the app as
// "getHomePageSections does not have a JavaScript implementation" and
// "Invalid type for key requestManager". This file must be the first import.

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function atobPolyfill(input: string): string {
    const str = String(input).replace(/[\t\n\f\r ]+/g, '').replace(/=+$/, '')
    if (str.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(str)) {
        throw new Error('atob: invalid base64 input')
    }
    let output = ''
    let buffer = 0
    let bits = 0
    for (let i = 0; i < str.length; i++) {
        buffer = (buffer << 6) | CHARS.indexOf(str.charAt(i))
        bits += 6
        if (bits >= 8) {
            bits -= 8
            output += String.fromCharCode((buffer >> bits) & 0xff)
        }
    }
    return output
}

function btoaPolyfill(input: string): string {
    const str = String(input)
    let output = ''
    for (let i = 0; i < str.length; i += 3) {
        const a = str.charCodeAt(i)
        const b = str.charCodeAt(i + 1)
        const c = str.charCodeAt(i + 2)
        if (a > 0xff || b > 0xff || c > 0xff) throw new Error('btoa: character out of range')
        const triplet = (a << 16) | ((b || 0) << 8) | (c || 0)
        output += CHARS.charAt((triplet >> 18) & 63) + CHARS.charAt((triplet >> 12) & 63)
        output += i + 1 < str.length ? CHARS.charAt((triplet >> 6) & 63) : '='
        output += i + 2 < str.length ? CHARS.charAt(triplet & 63) : '='
    }
    return output
}

const g: any = typeof globalThis !== 'undefined' ? globalThis : (Function('return this')())
if (typeof g.atob !== 'function') g.atob = atobPolyfill
if (typeof g.btoa !== 'function') g.btoa = btoaPolyfill

export {}
