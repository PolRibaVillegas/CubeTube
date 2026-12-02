const { TextDecoder, TextEncoder } = require('node:util');
const { ReadableStream, TransformStream, WritableStream } = require('node:stream/web');
const { BroadcastChannel } = require('node:worker_threads');

global.TextDecoder ??= TextDecoder;
global.TextEncoder ??= TextEncoder;
global.ReadableStream ??= ReadableStream;
global.TransformStream ??= TransformStream;
global.WritableStream ??= WritableStream;
global.BroadcastChannel ??= BroadcastChannel;
