const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!DOCTYPE html><html><body><div id="test"><span>Hello</span></div></body></html>');
const document = dom.window.document;
const XMLSerializer = dom.window.XMLSerializer;
const s = new XMLSerializer();
console.log(s.serializeToString(document.getElementById('test')));
