var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { websocketMask, websocketUnmask } = require("http");
    var {
      types: { isAnyArrayBuffer }
    } = require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function concatSlow(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) {
        const buf = list[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        const target2 = Buffer.allocUnsafeSlow(buf.length);
        target2.set(buf);
        return target2;
      }
      const target = Buffer.allocUnsafeSlow(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module2.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module2.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module2.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module2.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib = require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode, NOOP } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1) {
          throw new Error("Multiple extension negotiation responses");
        }
        const params = response[0];
        if (!params.client_no_context_takeover) {
          if (this._options.clientNoContextTakeover) {
            params.client_no_context_takeover = true;
          }
        } else if (this._options.clientNoContextTakeover === false) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) {
          throw new Error('Missing parameter "server_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) {
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          if (!this._inflate) {
            return;
          }
          const concat = fin ? bufferUtil.concat : bufferUtil.concatSlow;
          const data2 = concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData);
      this.removeListener("error", inflateOnError);
      this.on("error", NOOP);
      this.close();
      this[kPerMessageDeflate]._inflate = null;
      const err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      err[kStatusCode] = 1009;
      this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._headIndex = 0;
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
          cb();
          return;
        }
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        const head = this._buffers[this._headIndex];
        if (n === head.length) {
          this._headIndex++;
          if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(head);
            return dst2;
          }
          return head;
        }
        if (n < head.length) {
          this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n,
            head.length - n
          );
          if (!this._fin && !this._compressed && this._state === GET_DATA) {
            const dst2 = Buffer.allocUnsafeSlow(n);
            dst2.set(new Uint8Array(head.buffer, head.byteOffset, n));
            return dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n);
        }
        let dst;
        if (!this._fin && !this._compressed && this._state === GET_DATA) {
          dst = Buffer.allocUnsafeSlow(n);
        } else {
          dst = Buffer.allocUnsafe(n);
        }
        do {
          const buf = this._buffers[this._headIndex];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(buf, offset);
            this._headIndex++;
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[this._headIndex] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        if (this._headIndex === 0) return;
        this._buffers.splice(0, this._headIndex);
        this._headIndex = 0;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this.flushConsumedBuffers();
              this._loop = false;
              return;
          }
        } while (this._loop);
        this.flushConsumedBuffers();
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module2.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    var { randomFillSync } = require("crypto");
    var {
      types: { isUint8Array }
    } = require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module2.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var https = require("https");
    var http = require("http");
    var net = require("net");
    var querystring = require("querystring");
    var tls = require("tls");
    var { randomBytes, createHash } = require("crypto");
    var { Duplex, Readable } = require("stream");
    var { URL } = require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("information", (info) => {
        if (req[kAborted]) return;
        abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      });
      req.on("response", (res) => {
        if (req[kAborted]) return;
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        if (req[kAborted]) return;
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module2.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module2.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var http = require("http");
    var { Duplex } = require("stream");
    var { createHash } = require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http.createServer((req, res) => {
            const body = http.STATUS_CODES[426];
            res.writeHead(426, {
              Connection: "Upgrade",
              "Content-Length": body.length,
              "Content-Type": "text/plain",
              Upgrade: "websocket"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server2 = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server2.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message, {
            Allow: "GET"
          });
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (const event of Object.keys(map)) server2.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server2.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED;
      server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message, headers) {
      if (server2.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server2.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// armory.js
var models = [
  ["\u0410\u041A-74", "5,45 \xD7 39", 400, 31, 0.1, 30, 1.3, 0.51, 0],
  ["SCAR-H", "7,62 \xD7 51", 780, 46, 0.12, 20, 2.1, 0.68, 2],
  ["M16A4", "5,56 \xD7 45", 560, 32, 0.09, 30, 1.08, 0.38, 1],
  ["MP5", "9 \xD7 19", 350, 21, 0.075, 30, 0.59, 0.22, 0],
  ["\u0410\u041A\u041C", "7,62 \xD7 39", 420, 39, 0.11, 30, 1.86, 0.75, 0],
  ["G36C", "5,56 \xD7 45", 610, 29, 0.085, 30, 1.2, 0.43, 1],
  ["AUG A3", "5,56 \xD7 45", 620, 33, 0.095, 30, 1.12, 0.34, 2],
  ["\u0420\u041F\u041A-74", "5,45 \xD7 39", 750, 34, 0.105, 45, 1.44, 0.55, 2],
  ["M249", "5,56 \xD7 45", 990, 27, 0.08, 100, 1.62, 0.75, 4],
  ["\u0421\u0412\u0414", "7,62 \xD7 54", 880, 74, 0.42, 10, 3.8, 0.53, 3],
  ["M24", "7,62 \xD7 51", 920, 105, 1.15, 5, 4.55, 0.59, 4],
  ["\u0421\u0430\u0439\u0433\u0430-12", "12/70", 480, 88, 0.43, 8, 3.92, 0.93, 1],
  ["Glock 17", "9 \xD7 19", 170, 24, 0.17, 17, 0.92, 0.49, 0],
  ["\u041F\u041C", "9 \xD7 18", 90, 28, 0.2, 8, 1.27, 0.48, 0],
  ["UMP45", ".45 ACP", 450, 28, 0.11, 25, 0.89, 0.41, 1],
  ["P90", "5,7 \xD7 28", 660, 19, 0.067, 50, 0.51, 0.31, 3]
];
var bags = [[12, 0, 0], [18, 1, 200], [26, 3, 480], [36, 6, 850]];
var slotCost = { bandage: 1, med: 2, bomb: 2, frag: 1, kit: 3, hammer: 1, wood: 0.2, stone: 0.2, iron: 0.2 };
function used(p) {
  return Object.entries(slotCost).reduce((n, [k, v]) => n + Math.ceil((p[k] || 0) * v), 0) + p.mags.length + Object.values(p.rounds).reduce((n, r) => n + Math.ceil(r / 30), 0);
}
function init() {
  return { mags: [], rounds: {}, pack: 0, mods: {}, gun: 0, clip: 0, load: null };
}
function trade(p, key, i = 0) {
  const m = models[p.gun], lvl = Math.floor(p.xp.reduce((a, b) => a + b) / 300);
  let cost, slots = 0, apply;
  if (key === "weapon" && models[i]) {
    if (lvl < models[i][8] || p.mags.length) return false;
    cost = models[i][2];
    apply = () => {
      p.gun = i;
      p.mods = {};
    };
  } else if (key === "pack" && bags[i] && i > p.pack && lvl >= bags[i][1]) {
    cost = bags[i][2];
    apply = () => p.pack = i;
  } else if (key === "mag") {
    cost = 35;
    slots = 1;
    apply = () => p.mags.push({ id: p.gun, n: 0, type: 0 });
  } else if (key === "ammo" && [0, 1, 2].includes(i)) {
    cost = [40, 90, 65][i];
    slots = 1;
    let k = m[1] + ":" + i;
    apply = () => p.rounds[k] = (p.rounds[k] || 0) + 30;
  } else if (["grip", "silencer", "optic"].includes(key) && !p.mods[key]) {
    if (key === "grip" && [12, 13].includes(p.gun)) return false;
    cost = 150;
    apply = () => p.mods[key] = true;
  } else return false;
  if (p.cash < cost || used(p) + slots > bags[p.pack][0]) return false;
  p.cash -= cost;
  apply();
  return true;
}
function reload(p, type) {
  let k = models[p.gun][1] + ":" + type;
  let next = p.mags.find((m) => m.id === p.gun && m.n && m.type === type && m !== p.load);
  if (!next) next = p.mags.find((m) => m.id === p.gun && !m.n);
  if (!next) return false;
  if (!next.n) {
    if (!p.rounds[k]) return false;
    next.n = Math.min(p.rounds[k], models[p.gun][5]);
    next.type = type;
    p.rounds[k] -= next.n;
  }
  p.load = next;
  p.clip = next.n;
  return true;
}
function shot(p, armored) {
  if (!p.load?.n) return null;
  const m = models[p.gun];
  p.clip = --p.load.n;
  let factor = p.mods.grip ? 0.72 : 1;
  return { kick: m[6] * factor, drift: (Math.random() * 2 - 1) * m[7] * factor, noise: p.mods.silencer ? 0.4 : 1, damage: m[3] * (armored ? [0.7, 0.95, 0.48] : [1, 0.9, 1.18])[p.load.type] };
}

// field.js
var names = { med: "\u041C\u0435\u0434\u0441\u0443\u043C\u043A\u0430", bandage: "\u0411\u0438\u043D\u0442", kit: "\u041F\u0428\u041A", hammer: "\u041C\u043E\u043B\u043E\u0442\u043E\u043A", wood: "\u0414\u0435\u0440\u0435\u0432\u043E", stone: "\u0411\u0435\u0442\u043E\u043D", iron: "\u0416\u0435\u043B\u0435\u0437\u043E", frag: "\u0413\u0440\u0430\u043D\u0430\u0442\u0430", bomb: "\u0417\u0430\u0440\u044F\u0434" };
var ammo = ["\u043E\u0431\u044B\u0447\u043D\u044B\u0435", "\u0431\u0440\u043E\u043D\u0435\u0431\u043E\u0439\u043D\u044B\u0435", "\u044D\u043A\u0441\u043F\u0430\u043D\u0441\u0438\u0432\u043D\u044B\u0435"];
function contents(p) {
  const rows = [];
  for (const key of Object.keys(slotCost)) if (p[key]) rows.push({ key, name: names[key], n: +p[key] });
  for (const [key, n] of Object.entries(p.rounds)) if (n) rows.push({ key, name: key.split(":")[0] + " " + ammo[key.split(":")[1]], n, loose: true });
  p.mags.forEach((m, index) => rows.push({ name: models[m.id][0] + " \u2022 \u043C\u0430\u0433\u0430\u0437\u0438\u043D " + (m.n ? m.n + " " + ammo[m.type] : "\u043F\u0443\u0441\u0442") + (p.load === m ? " (\u0432 \u043E\u0440\u0443\u0436\u0438\u0438)" : ""), n: 1, index }));
  return rows;
}
function remove(p, i, all) {
  let row = contents(p)[i];
  if (!row) return;
  if (row.index != null) {
    row.mag = p.mags.splice(row.index, 1)[0];
    if (row.mag === p.load) {
      p.load = null;
      p.clip = 0;
      p.reload = 0;
      row.name = row.name.replace(" (\u0432 \u043E\u0440\u0443\u0436\u0438\u0438)", "");
    }
  } else {
    if (!all) row.n = 1;
    const obj = row.loose ? p.rounds : p;
    obj[row.key] -= row.n;
    if (p.hand === row.key && !obj[row.key]) p.hand = "gun";
  }
  return row;
}
function collect(p, row) {
  const copy = { ...p, mags: p.mags.slice(), rounds: { ...p.rounds } };
  if (row.mag) copy.mags.push(row.mag);
  else {
    const obj = row.loose ? copy.rounds : copy;
    if (["hammer", "kit"].includes(row.key) && obj[row.key]) return false;
    obj[row.key] = (obj[row.key] || 0) + row.n;
  }
  if (used(copy) > bags[p.pack][0]) return false;
  Object.assign(p, copy);
  return true;
}
function pose(p, act, u, dt, now) {
  if (p.stance === "slide") {
    if (now >= p.slideEnd) p.stance = "crouch";
  } else if (act === "prone") p.stance = p.stance === "prone" ? "stand" : "prone";
  else if (act === "crouch") {
    if (p.stance === "stand" && u.run && (u.f || u.r) && now >= p.nextSlide) {
      p.stance = "slide";
      p.slideEnd = now + 0.65;
      p.nextSlide = now + 1.6;
      p.slideAngle = p.a - Math.atan2(u.r || 0, u.f || 0);
    } else p.stance = p.stance === "crouch" ? "stand" : "crouch";
  }
  const height = { stand: 1.6, crouch: 1.03, slide: 0.65, prone: 0.38 }[p.stance];
  p.eye += Math.max(-dt * 6, Math.min(dt * 6, height - p.eye));
  return { stand: u.run ? 9 : 6, crouch: 3.1, slide: 4 + 13 * Math.max(0, p.slideEnd - now), prone: 1.55 }[p.stance];
}

// base.js
var obstacles = [[-5.84, -5.7, 4.92, 2.6], [-6.9, -10, 5.9, 3], [6.52, -11, 4, 2.55], [3.12, -6, 0.62, 0.62], [-3.11, -13, 0.62, 0.62]];
function walkable(x, z) {
  return Math.abs(x) < 8.7 && Math.abs(z) < 24.9 && !obstacles.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + 0.34 && Math.abs(z - cz) < d / 2 + 0.34);
}
function hangar(p, action, u, dt, now) {
  const speed = pose(p, action, u, dt, now);
  const sliding = p.stance === "slide";
  const a = sliding ? p.slideAngle : p.a;
  const f = sliding ? 1 : u.f || 0, r = sliding ? 0 : u.r || 0;
  const d = speed * dt / Math.max(1, Math.hypot(f, r));
  const x = p.bx + d * (r * Math.cos(a) - f * Math.sin(a)), z = p.bz - d * (r * Math.sin(a) + f * Math.cos(a));
  if (walkable(x, p.bz)) p.bx = x;
  if (walkable(p.bx, z)) p.bz = z;
  const dx = -5.68 - p.bx, dz = -6.34 - p.bz;
  p.vendorDistance = Math.hypot(dx, dz);
  p.vendor = p.vendorDistance <= 3.55 && p.bz > -4.4 && -Math.sin(p.a) * dx - Math.cos(p.a) * dz > 0.57 * p.vendorDistance && Math.abs(p.v) < 0.85;
}
function refreshBag(p) {
  p.items = contents(p);
  p.slots = used(p);
}

// buildings.js
var difficulty = [
  { delay: 0.86, sight: 47, fire: 0.065, accuracy: 0.1, cooldown: 0.91, movement: 0.76 },
  { delay: 0.42, sight: 80, fire: 0.12, accuracy: 0.21, cooldown: 0.68, movement: 1 },
  { delay: 0.2, sight: 120, fire: 0.23, accuracy: 0.36, cooldown: 0.42, movement: 1.13 }
];
function structure(b) {
  if (b.type !== "house") return [b];
  let parts = [];
  function add(x, z, w, d, y, h, type) {
    parts.push({ x: b.x + x, z: b.z + z, w, d, y, h, type });
  }
  for (let s of [-1, 1]) {
    for (let k of [-1, 1]) {
      add(s * 4.85, k * 9.3, 6.3, 0.4, 0, b.h, "wall");
      add(s * 7.8, k * 6.6, 0.4, 5.4, 0, b.h, "wall");
    }
    add(0, s * 9.3, 3.4, 0.4, 3, b.h - 3, "wall");
    add(s * 7.8, 0, 0.4, 7.8, 0, 1.04, "sill");
    add(s * 7.8, 0, 0.4, 7.8, 2.4, b.h - 2.4, "wall");
    add(s * 3.4, s * 3, 2.5, 1.5, 0, 1.23, "cover");
    add(s * 4.8, 0, 0.55, 0.55, 0, b.h, "pillar");
  }
  add(0, 0, 16, 19, b.h, 0.3, "roof");
  return parts;
}

// maps.js
function district(id) {
  const radius = 320 * Math.sqrt(8), blocks = [], roads = [], collision = [], trees = [], links = [];
  let seed = 762 + id;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function block(type, x, z, h = 12, a = 0, w = 16, d = 19) {
    const b = { type, x, z, w, d, a, h, y: 0 };
    blocks.push(b);
    const c = Math.cos(a), s = Math.sin(a);
    if (type === "house") {
      for (const p of structure({ type, x: 0, z: 0, h })) {
        collision.push({ ...p, x: x + p.x * c + p.z * s, z: z - p.x * s + p.z * c, a });
      }
    } else if (type === "hangar") {
      for (let sign of [-1, 1]) collision.push({ x: x + sign * w / 2, z, w: 0.6, d, y: 0, h });
      collision.push({ x, z: z - d / 2, w, d: 0.6, y: 0, h });
    } else collision.push(b);
  }
  function route(width, ...points2) {
    for (let n = 1; n < points2.length; n++) {
      let [x, z] = points2[n - 1], [u, v] = points2[n], len = Math.hypot(u - x, v - z);
      roads.push({ x: (u + x) / 2, z: (v + z) / 2, d: len, w: width, a: Math.atan2(u - x, v - z) });
      for (let i = 0; i < len; i += 15) links.push([x + (u - x) * i / len, z + (v - z) * i / len, width]);
    }
  }
  if (id === 0) {
    block("church", 0, -64, 21, 0, 20, 25);
    route(11, [-230, -815], [-172, -480], [-96, -270], [-41, -148], [-36, -74], [-15, -37], [0, -21], [0, 40], [50, 176], [25, 320], [-35, 553], [-215, 849]);
    route(8, [-835, 205], [-462, 153], [-140, 44], [-45, 42], [0, 40], [106, 64], [232, 118], [547, 153], [818, 320]);
    route(7, [0, -21], [19, -42], [46, -93], [196, -108], [548, -197], [810, -262]);
    for (let i of [-1, 1]) {
      block("house", 23 * i, -8, 15, 0.07 * i);
      block("house", 31 * i, 21, 9, -0.26 * i);
      block("house", 67 * i, -66, 12, -0.16 * i);
      block("house", 52 * i, -120, 18, 0.4 * i);
    }
    for (let i = 0; i < 42; i++) trees.push([(i % 2 ? 1 : -1) * (10 + random() * 54), random() * 104 - 87, 5 + random() * 9]);
  } else if (id === 1) {
    block("arch", 38, -131, 72, 0, 128, 95);
    block("stack", -58, -128, 117, 0, 12, 12);
    for (let i = 0; i < 5; i++) block("house", -47 - i * 22, -81, 24);
    for (let i = 0; i < 4; i++) block("house", 67 + i * 22, -40, 15);
    for (let i of [-1, 1]) block("house", i * 26, 25, 12);
    block("tower", -213, -230, 90, 0, 88, 88);
    block("tower", -113, -300, 98, 0, 88, 88);
    route(14, [0, -72], [0, 120], [58, 264], [265, 405], [335, 752]);
    route(13, [-861, -66], [-513, -23], [-315, -34], [0, -26], [206, -13], [485, 96], [843, 220]);
    route(9, [-646, -542], [-378, -280], [-200, -65], [-190, 85], [-404, 580]);
    for (let j = 0; j < 4; j++) route(9, [147 + j * 87, -678], [147 + j * 87, -155], [190 + j * 87, -20]);
  } else {
    route(55, [-92, -844], [-92, 844]);
    route(16, [-344, -11], [13, -11], [248, -49], [385, -213], [515, -566]);
    route(9, [0, -689], [0, 270], [58, 389], [350, 765]);
    block("control", -39, -92, 30, 0, 10, 10);
    block("radar", 64, -86, 32, 0, 19, 19);
    for (let i = 0; i < 4; i++) block("hangar", 40 + 51 * i, -49, 14, 0, 40, 47);
    for (let i = 0; i < 6; i++) block("hangar", -186 - 54 * i, -65, 15, 0, 40, 44);
    for (let i = 0; i < 4; i++) block("house", 34 + i * 27, 31, 6);
    for (let i = 0; i < 5; i++) route(8, [134, -235 + i * 121], [328, -195 + i * 112], [623, -350 + i * 155]);
  }
  for (let j = 0; j < 5; j++) {
    const path = [];
    for (let i = 0; i <= 28; i++) {
      let a = i * Math.PI / 14, r = (182 + 144 * j) * (1 + 0.08 * Math.sin(a * 4 + j));
      let x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (id === 1 && z < 0 && x < 122 && x > -288 && j <= 1 || id === 2 && x < 5 && x > -415) {
        if (path.length > 1) route(8, ...path);
        path.length = 0;
        continue;
      }
      path.push([x, z]);
    }
    if (path.length > 1) route(8, ...path);
  }
  for (let j = 0; j < 1900; j++) {
    let [x, z, w] = links[Math.floor(random() * links.length)];
    let theta = random() * Math.PI * 2, r = 35 + random() * 56;
    x += Math.sin(theta) * r;
    z += Math.cos(theta) * r;
    if (Math.hypot(x, z) > 866 || Math.hypot(x, z) < 148 || id === 2 && x < -44 && x > -161) continue;
    if (links.some(([u, v, k]) => (x - u) ** 2 + (z - v) ** 2 < (k / 2 + 17) ** 2)) continue;
    if (blocks.some((b) => Math.abs(x - b.x) < b.w / 2 + 24 && Math.abs(z - b.z) < b.d / 2 + 26)) continue;
    if (j < 650) block("house", x, z, 6 + 3 * Math.floor(random() * (id === 2 ? 2 : 5)), id === 2 ? 0 : Math.round(theta * 5) / 5);
    else if (id === 0 || random() < 0.18) trees.push([x, z, 5 + random() * 12]);
  }
  return { id, radius, blocks, roads, trees, collision };
}
function localIndex(list) {
  let table = /* @__PURE__ */ new Map();
  for (let b of list) {
    let r = (b.w + b.d) * 0.5 + 3;
    for (let x = Math.floor((b.x - r) / 32); x <= Math.floor((b.x + r) / 32); x++)
      for (let z = Math.floor((b.z - r) / 32); z <= Math.floor((b.z + r) / 32); z++) {
        let key = x * 1024 + z;
        if (!table.has(key)) table.set(key, []);
        table.get(key).push(b);
      }
  }
  return (p) => table.get(Math.floor(p.x / 32) * 1024 + Math.floor(p.z / 32)) || [];
}

// sim.js
var roles = ["\u0428\u0442\u0443\u0440\u043C\u043E\u0432\u0438\u043A", "\u041C\u0435\u0434\u0438\u043A", "\u0418\u043D\u0436\u0435\u043D\u0435\u0440", "\u041F\u0438\u043B\u043E\u0442"];
var guns = [
  ["\u041A\u0430\u0440\u0430\u0431\u0438\u043D", 26, 0.17, 24, 0, 0],
  ["\u041F\u041F \xAB\u0428\u043A\u0432\u0430\u043B\xBB", 19, 0.085, 35, 0, 1],
  ["\u0412\u0438\u043D\u0442\u043E\u0432\u043A\u0430 \xAB\u041F\u0438\u043A\xBB", 78, 0.72, 8, 2, 1],
  ["\u041F\u0438\u0441\u0442\u043E\u043B\u0435\u0442 \xAB\u0418\u0441\u043A\u0440\u0430\xBB", 33, 0.22, 16, 1, 1],
  ["\u041F\u0443\u043B\u0435\u043C\u0451\u0442 \xAB\u0411\u043E\u0440\u0442\xBB", 29, 0.12, 60, 3, 1]
];
var shop = [
  ["\u041C\u043E\u043B\u043E\u0442\u043E\u043A", "hammer", 100],
  ["\u041F\u0428\u041A", "kit", 400],
  ["\u0414\u0435\u0440\u0435\u0432\u043E \xD75", "wood", 50],
  ["\u0411\u0435\u0442\u043E\u043D \xD75", "stone", 75],
  ["\u0416\u0435\u043B\u0435\u0437\u043E \xD75", "iron", 100],
  ["\u0411\u043E\u0435\u0437\u0430\u043F\u0430\u0441 +60", "ammo", 45],
  ["\u041C\u0435\u0434\u0441\u0443\u043C\u043A\u0430 +65", "med", 95],
  ["\u0413\u0440\u0430\u043D\u0430\u0442\u0430", "frag", 90],
  ["\u0417\u0430\u0440\u044F\u0434", "bomb", 120],
  ["\u0411\u0440\u043E\u043D\u044F", "armor", 250],
  ["\u0420\u044E\u043A\u0437\u0430\u043A", "bag", 150],
  ["\u041C\u0430\u0441\u043A\u0445\u0430\u043B\u0430\u0442", "camo", 180],
  ["\u0422\u0440\u0430\u043D\u0441\u043F\u043E\u0440\u0442\u043D\u044B\u0439 \u041C\u0438-\u041B", "heli", 700],
  ["\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u043D\u043E\u0439 \u041C\u0438-\u0421", "fast", 1200],
  ["\u0413\u0440\u0443\u0437 \xD715", "cargo", 180],
  ...guns.map((g, i) => [g[0], "g" + i, i * 130])
];
var plans = [
  ["\u041C\u0435\u0448\u043A\u0438", 3, 1.2, 1, [2, 1, 0], 75],
  ["\u0412\u044B\u0448\u043A\u0430", 4, 5, 4, [5, 3, 3], 180],
  ["\u0414\u0432\u0435\u0440\u044C", 3, 3, 0.6, [2, 0, 1], 80],
  ["\u0411\u043B\u043E\u043A", 4, 2.5, 1, [0, 3, 1], 95]
];
var mats = ["wood", "stone", "iron"];
var dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
var rad = (a) => Math.hypot(a.x, a.z);
var base = (t) => ({
  x: [-2800, 2800, 2800, -2800][t],
  z: [-2800, -2800, 2800, 2800][t]
});
var facing = (p) => ({ x: -Math.sin(p.a), z: -Math.cos(p.a) });
var ahead = (p, n) => ({ x: p.x + facing(p).x * n, z: p.z + facing(p).z * n });
var terrain = [];
for (let i = -3; i <= 3; i++)
  for (let j = -3; j <= 3; j++) {
    let x = i * 68 + 32, z = j * 68 + 32;
    if (Math.hypot(x, z) > 265) continue;
    terrain.push(
      { x, z, w: 16, h: 5 + (i * j + 10) % 4 * 3, d: 19, type: "house" },
      { x: x - 14, z: z + 11, w: 6, h: 2.6, d: 2.5, type: "box" }
    );
  }
for (let i = 0; i < 60; i++) {
  let x = 260 * Math.sin(i * 13.4), z = 260 * Math.cos(i * 13.4);
  terrain.push({ x, z, w: 4, h: 2 + i % 4, d: 4, type: "rock" });
}
function ray(p, b) {
  if (b.a) {
    let x = b.x - p.x, z = b.z - p.z, c2 = Math.cos(b.a), s = Math.sin(b.a);
    return ray({ x: 0, z: 0, y: p.y, eye: p.eye, v: p.v, a: p.a - b.a }, { ...b, a: 0, x: x * c2 - z * s, z: x * s + z * c2 });
  }
  let c = Math.cos(p.v), f = facing(p), lo = 0, hi = 300;
  for (let [o, d, l] of [
    [b.x - p.x, f.x * c, b.w],
    [b.y + b.h / 2 - p.y - (p.eye ?? 1.6), Math.sin(p.v), b.h],
    [b.z - p.z, f.z * c, b.d]
  ]) {
    let a = (o - l / 2) / (d || 1e-8), e = (o + l / 2) / (d || 1e-8);
    lo = Math.max(lo, Math.min(a, e));
    hi = Math.min(hi, Math.max(a, e));
  }
  return lo <= hi ? lo : Infinity;
}
terrain.forEach((b) => b.y = 0);
function boxes(b) {
  if (b.open) return [];
  if (b.kind !== 1 || b.stage < 3) return [b];
  return [
    { ...b, y: 4.7, h: 0.3 },
    ...[-1.8, 1.8].flatMap(
      (x) => [-1.8, 1.8].map((z) => ({
        ...b,
        x: b.x + x,
        z: b.z + z,
        w: 0.35,
        d: 0.35
      }))
    )
  ];
}
function marks(b) {
  let l = b.w * 0.36, k = b.d * 0.36;
  return [
    { x: b.x - l, z: b.z - k },
    { x: b.x + l, z: b.z + k }
  ].map((m) => ({ ...m, y: b.h + 0.08 }));
}
function profile() {
  return { cash: 4e3, xp: [0, 0, 0, 0], skills: [0, 0, 0, 0] };
}
var level = (p) => Math.floor(p.xp.reduce((a, b) => a + b) / 300);
var points = (p) => level(p) - p.skills.reduce((a, b) => a + b);
var inside = (p, b, r) => b.a ? Math.abs((p.x - b.x) * Math.cos(b.a) - (p.z - b.z) * Math.sin(b.a)) < b.w / 2 + r && Math.abs((p.x - b.x) * Math.sin(b.a) + (p.z - b.z) * Math.cos(b.a)) < b.d / 2 + r : Math.abs(p.x - b.x) < b.w / 2 + r && Math.abs(p.z - b.z) < b.d / 2 + r;
var gear = () => ({
  gun: 0,
  clip: 24,
  ammo: 120,
  med: 1,
  frag: 0,
  bomb: 0,
  wood: 0,
  stone: 0,
  iron: 0,
  cargo: 0
});
var weight = (p) => p.wood + p.stone + p.iron + p.med + p.frag + p.bomb;
function world(quick = false, settings = {}) {
  const ai = difficulty[settings.difficulty] || difficulty[1];
  const layout = settings.native && [0, 1, 2].includes(settings.map) ? district(settings.map) : null;
  const radius = layout?.radius || 320;
  const geometry = layout?.collision || (settings.native ? terrain.flatMap(structure) : terrain);
  const nearby = localIndex(geometry);
  let preparing = !!settings.waitForLaunch;
  let s = {
    ps: [],
    bs: [],
    loot: [],
    zone: { x: 0, z: 0, a: 0, turn: 0, team: -1, time: 0 },
    score: [0, 0, 0, 0],
    clock: 0,
    quick,
    goal: quick ? 60 : 1e3,
    win: -1,
    round: 1,
    fx: []
  };
  let inputs = {}, serial = 100;
  function spawn(id, t, bot, prof = profile(), lock = 0) {
    let b = base(t), r = quick ? 85 : radius * 0.76;
    let p = {
      id,
      t,
      bot,
      ...prof,
      ...gear(),
      ...b,
      a: Math.atan2(b.x, b.z),
      v: 0,
      y: 0,
      hp: 100,
      state: "base",
      lock,
      cd: 0,
      walk: 0,
      reload: 0,
      plan: 0,
      hold: 0,
      until: 0
    };
    if (bot)
      Object.assign(p, {
        state: "land",
        x: b.x / 3960 * r + Math.random() * 40 - 20,
        z: b.z / 3960 * r + Math.random() * 40 - 20
      });
    if (!bot && settings.native) {
      Object.assign(p, init(), { slots: 0, items: [], vendorDistance: 8.09, bx: -5.68, bz: 1.75, baseAngle: p.a, a: 0, ammo: 0, roundType: 1, shots: 0, gun: 0, owned: false, med: 0, bandage: 0, hand: "gun", stance: "stand", eye: 1.6, nextSlide: 0 });
    }
    if (bot && settings.native) {
      for (let j = 0; j < 20 && nearby(p).some((b2) => b2.y < 1.8 && inside(p, b2, 0.6)); j++) {
        p.x = b.x / 3960 * r + Math.random() * 40 - 20;
        p.z = b.z / 3960 * r + Math.random() * 40 - 20;
      }
    }
    s.ps[id] = p;
    inputs[id] = {};
    return p;
  }
  for (let i = 0; i < 100; i++) spawn(i, i % 4, true);
  function join(t, prof) {
    let p = s.ps.find((p2) => p2.bot && p2.t === t) || s.ps.find((p2) => p2.bot);
    return p ? spawn(p.id, p.t, false, prof) : null;
  }
  function note(p, msg) {
    p.msg = msg;
    p.until = s.clock + 2.6;
  }
  function earn(p, n, i, x = n) {
    if (p.bot) return;
    if (i === 3) n = Math.round(n * (1 + 0.05 * p.skills[3]));
    p.cash += n;
    p.xp[i] += x;
    if (n) note(p, "+" + n + " \u20BD \xB7 " + roles[i]);
  }
  function resp(p) {
    spawn(
      p.id,
      p.t,
      p.bot,
      { cash: p.cash, xp: p.xp, skills: p.skills },
      quick ? 5 : 120
    );
  }
  function hurt(p, q, n) {
    if (q.t === p.t || q.state !== "land") return;
    q.hp -= n * (q.armor ? 0.7 : 1);
    if (q.hp <= 0) {
      q.hp = 0;
      q.state = "down";
      q.wait = q.bot ? 10 : quick ? 20 : 300;
      s.score[p.t]++;
      earn(p, 150, 0, 50);
    }
  }
  function blast(p, c, r, n) {
    s.fx.push({ ...c, y: 1, life: 0.45, r });
    for (let b of s.bs)
      if (b.kind >= 0 && b.t !== p.t && dist(b, c) < r) {
        b.hp -= n;
        if (b.hp <= 0) {
          s.bs = s.bs.filter((a) => a !== b);
          earn(p, 100, 2);
        }
      }
    for (let q of s.ps) if (dist(q, c) < r && q.y < r) hurt(p, q, 115);
  }
  function buy(p, i) {
    if (settings.native) {
      if (i === 5) {
        if (p.cash < 25 || used(p) >= bags[p.pack][0]) return note(p, "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E \u043C\u0435\u0441\u0442\u0430 \u0438\u043B\u0438 \u0434\u0435\u043D\u0435\u0433");
        p.cash -= 25;
        p.bandage++;
        return note(p, "\u0411\u0438\u043D\u0442 \xB7 \u221225 \u20BD");
      }
      if (i === 10 || i >= 15) return;
      let k2 = shop[i]?.[1];
      if (k2 in slotCost && used(p) + Math.ceil(slotCost[k2]) > bags[p.pack][0]) return note(p, "\u0420\u044E\u043A\u0437\u0430\u043A \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D");
    }
    let item = shop[i];
    if (!item) return;
    let [name, k, c] = item;
    if (p.cash < c) return note(p, "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E \u0434\u0435\u043D\u0435\u0433");
    if (k === "cargo" && !p.heli && !p.fast)
      return note(p, "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u043A\u0443\u043F\u0438 \u0432\u0435\u0440\u0442\u043E\u043B\u0451\u0442");
    if (k[0] === "g") {
      let a = Number(k[1]), g = guns[a];
      if (p.xp[g[4]] < g[5] * 200)
        return note(p, "\u041D\u0443\u0436\u043D\u043E 200 \u043E\u043F\u044B\u0442\u0430 \xB7 " + roles[g[4]]);
      p.gun = a;
      p.clip = g[3];
    } else if (mats.includes(k) || ["med", "bomb", "frag"].includes(k)) {
      let n = mats.includes(k) ? 5 : 1;
      if (!settings.native && weight(p) + n > (p.bag ? 60 : 25)) return note(p, "\u0420\u044E\u043A\u0437\u0430\u043A \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D");
      p[k] += n;
    } else if (k === "ammo") p.ammo += 60;
    else if (k === "cargo" && p.cargo < 4) p.cargo++;
    else if (p[k]) return note(p, "\u0423\u0436\u0435 \u043A\u0443\u043F\u043B\u0435\u043D\u043E \u0438\u043B\u0438 \u043D\u0435\u0442 \u043C\u0435\u0441\u0442\u0430");
    else p[k] = true;
    p.cash -= c;
    note(p, name + " \xB7 \u2212" + c + " \u20BD");
  }
  function launch(p, heli) {
    if (heli && !p.heli && !p.fast) return note(p, "\u041D\u0443\u0436\u0435\u043D \u0432\u0435\u0440\u0442\u043E\u043B\u0451\u0442");
    if (!heli && p.cargo) return note(p, "\u0413\u0440\u0443\u0437 \u0442\u0440\u0435\u0431\u0443\u0435\u0442 \u0432\u044B\u043B\u0435\u0442\u0430 \u043D\u0430 \u0432\u0435\u0440\u0442\u043E\u043B\u0451\u0442\u0435");
    if (!heli && p.lock > 0) return note(p, "\u041A\u0440\u044B\u043B\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D\u043E");
    let end = quick ? { x: -45, z: -45 } : { x: Math.sign(p.x) * (radius * 0.665), z: Math.sign(p.z) * (radius * 0.665) };
    if (quick) {
      end.x = Math.sign(p.x) * 68;
      end.z = Math.sign(p.z) * 68;
    }
    preparing = false;
    let riders = heli ? s.ps.filter((q) => q.t === p.t && q.seat === p.id && q.state === "base") : [];
    for (let q of [p, ...riders])
      Object.assign(q, {
        ...settings.native ? { a: q.baseAngle, stance: "stand", eye: 1.6 } : {},
        state: "air",
        pilot: p.id,
        air: heli,
        duration: heli ? p.fast ? 60 : 90 : 180,
        left: quick ? heli ? 3 : 6 : heli ? p.fast ? 60 : 90 : 180,
        end,
        seat: null,
        y: 500
      });
    if (heli) {
      p.fast = false;
      p.heli = false;
    }
  }
  function build(p) {
    let pos = ahead(p, 4), b = s.bs.find((b2) => b2.t === p.t && b2.kind === -1), [name, w, h, d, c] = plans[p.plan];
    if (!p.hammer || !b || dist(p, b) > 40 || dist(pos, b) + Math.hypot(w, d) / 2 > 40)
      return note(p, "\u041D\u0443\u0436\u043D\u044B \u043C\u043E\u043B\u043E\u0442\u043E\u043A \u0438 \u0441\u0432\u043E\u0439 \u041F\u0428\u041A \u0432 \u0440\u0430\u0434\u0438\u0443\u0441\u0435 40 \u043C");
    if (rad(pos) + 3 > radius || [...nearby(pos), ...s.bs].some(
      (a) => inside(pos, a, Math.max(w, d) / 2 + 0.2)
    ))
      return note(p, "\u041F\u043B\u043E\u0449\u0430\u0434\u043A\u0430 \u0437\u0430\u043D\u044F\u0442\u0430");
    if (c.some((n, i) => n > p[mats[i]]))
      return note(p, "\u041D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u043E\u0432");
    c.forEach((n, i) => p[mats[i]] -= n);
    s.bs.push({
      ...pos,
      w,
      h: 0.22,
      d,
      y: 0,
      t: p.t,
      kind: p.plan,
      id: serial++,
      parent: b.id,
      hp: 200 + 10 * p.skills[2],
      stage: 0,
      hits: 0
    });
    note(p, "\u041D\u0430\u0432\u0435\u0434\u0438 \u043F\u0440\u0438\u0446\u0435\u043B \u043D\u0430 \u043A\u0440\u0435\u0441\u0442\u0438\u043A \u0438 \u043D\u0430\u0436\u043C\u0438 \u041B\u041A\u041C");
  }
  function interact(p, u, dt) {
    let near = s.bs.filter((b) => dist(p, b) < 5).sort((a, b) => dist(p, a) - dist(p, b)), hq = near.find((b) => b.kind === -1);
    let ally = s.ps.find(
      (q) => q !== p && q.t === p.t && dist(p, q) < 4 && q.state === "down"
    );
    if (ally && settings.native && (p.hand !== "med" || !p.med)) {
      p.hold = 0;
      if (u.e) note(p, "\u0414\u043B\u044F \u0440\u0435\u0430\u043D\u0438\u043C\u0430\u0446\u0438\u0438 \u0432\u043E\u0437\u044C\u043C\u0438 \u043C\u0435\u0434\u0441\u0443\u043C\u043A\u0443 [5]");
      return;
    }
    let target = ally || hq && hq.t !== p.t && hq;
    if (u.e && target) {
      if (p.target !== target.id) {
        p.target = target.id;
        p.hold = 0;
      }
      p.hold += dt;
      p.need = ally ? 4 : 8;
      if (p.hold >= p.need) {
        if (ally) {
          if (settings.native && !--p.med) p.hand = "gun";
          Object.assign(ally, { state: "land", hp: 65 });
          earn(p, 120, 1);
        } else {
          let old = s.bs.find((b) => b.kind === -1 && b.t === p.t);
          if (old) {
            s.bs = s.bs.filter((b) => b !== old);
            s.bs.filter((b) => b.parent === old.id).forEach((b) => {
              b.t = -1;
              b.open = b.kind === 2;
            });
          }
          for (let b of s.bs)
            if (b === hq || b.parent === hq.id) {
              b.t = p.t;
              b.open = false;
            }
          earn(p, 250, 2);
        }
        p.hold = 0;
      }
    } else p.hold = 0;
    if (u.action === "use" && !target) {
      let b = near.find(
        (b2) => b2.t === p.t && b2.stage === 3 && [1, 2].includes(b2.kind)
      );
      if (b?.kind === 2) b.open = !b.open;
      if (b?.kind === 1) Object.assign(p, { x: b.x, z: b.z, y: 5 });
    }
    if (u.action === "supply" && hq?.t === p.t) {
      if (p.cargo) {
        (hq.stock ??= []).push(...Array(p.cargo).fill(p.id));
        earn(p, p.cargo * 210, 3, 100);
        p.cargo = 0;
      } else if (hq.stock?.length && p.cash >= 195 && (settings.native ? used(p) + 3 <= bags[p.pack][0] : weight(p) + 15 <= (p.bag ? 60 : 25))) {
        let seller = s.ps[hq.stock.shift()];
        p.cash -= 195;
        mats.forEach((k) => p[k] += 5);
        if (!seller.bot && seller !== p) earn(seller, 25, 3);
        note(p, "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E \u043F\u043E 5 \u0435\u0434\u0438\u043D\u0438\u0446 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u043E\u0432");
      } else note(p, "\u041D\u0443\u0436\u043D\u044B \u0433\u0440\u0443\u0437 \u043D\u0430 \u0441\u043A\u043B\u0430\u0434\u0435, 195 \u20BD \u0438 15 \u043C\u0435\u0441\u0442");
    }
  }
  function tick(dt) {
    s.clock += dt;
    if (s.win >= 0) {
      if (s.clock > s.reset) {
        preparing = !!settings.waitForLaunch;
        s.round++;
        s.win = -1;
        s.score.fill(0);
        s.bs = [];
        s.loot = [];
        Object.assign(s.zone, { x: 0, z: 0, time: 0, team: -1 });
        for (let p of s.ps)
          spawn(p.id, p.t, p.bot, { cash: p.cash, xp: p.xp, skills: p.skills });
      }
      return;
    }
    s.fx = s.fx.filter((f) => (f.life -= dt) > 0);
    let z = s.zone;
    if (!preparing) {
      if ((z.turn -= dt) <= 0) {
        z.turn = 5 + Math.random() * 9;
        z.a += (Math.random() - 0.5) * 3;
      }
      if (rad(z) > radius - 44) {
        z.a = Math.atan2(-z.z, -z.x);
        z.turn = 10;
      }
      z.x += Math.cos(z.a) * dt * 2;
      z.z += Math.sin(z.a) * dt * 2;
    }
    let dynamic = s.bs.flatMap(boxes), walls = geometry.concat(dynamic);
    for (let p of s.ps) {
      if (preparing && p.bot) continue;
      let u = inputs[p.id] || {}, act = u.action;
      u.action = null;
      p.cd -= dt;
      p.lock = Math.max(0, p.lock - dt);
      if (!p.bot && Number.isFinite(u.a)) {
        p.a = u.a;
        p.v = Math.max(-1.54, Math.min(1.54, u.v || 0));
      }
      if (act === "skill" && points(p) > 0 && p.skills[u.i] < 5)
        p.skills[u.i]++;
      if (p.state === "base") {
        if (settings.native) {
          hangar(p, act, u, dt, s.clock);
          if (["buy", "weapon", "mag", "ammo", "pack", "silencer", "optic", "grip", "starter"].includes(act) && !p.vendor) {
            note(p, "\u041F\u043E\u0434\u043E\u0439\u0434\u0438 \u043A \u0442\u043E\u0440\u0433\u043E\u0432\u0446\u0443 \u0438 \u043F\u043E\u0441\u043C\u043E\u0442\u0440\u0438 \u043D\u0430 \u043D\u0435\u0433\u043E");
            refreshBag(p);
            continue;
          }
          if (act === "starter") {
            if (p.owned || p.cash < 475 || used(p) + 2 > bags[p.pack][0]) note(p, "\u041D\u0443\u0436\u043D\u043E 475 \u20BD, \u043F\u0443\u0441\u0442\u043E\u0439 \u0441\u043B\u043E\u0442 \u043E\u0440\u0443\u0436\u0438\u044F \u0438 2 \u043C\u0435\u0441\u0442\u0430");
            else {
              trade(p, "weapon", 0);
              trade(p, "mag");
              trade(p, "ammo", 0);
              p.owned = true;
              p.roundType = 0;
              note(p, "\u0410\u041A-74, \u043C\u0430\u0433\u0430\u0437\u0438\u043D \u0438 30 \u043F\u0430\u0442\u0440\u043E\u043D\u043E\u0432 \xB7 \u2212475 \u20BD");
            }
          }
          if (act === "buy") buy(p, u.i);
          if (["weapon", "mag", "ammo", "pack", "silencer", "optic", "grip"].includes(act)) {
            if (act === "weapon" && p.owned) note(p, "\u041E\u0440\u0443\u0436\u0438\u0435 \u0443\u0436\u0435 \u0432\u044B\u0431\u0440\u0430\u043D\u043E");
            else if (!p.owned && !["weapon", "pack"].includes(act)) note(p, "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438 \u043E\u0440\u0443\u0436\u0438\u0435");
            else if (trade(p, act, u.i)) {
              if (act === "weapon") p.owned = true;
              if (act === "ammo") p.roundType = u.i;
              note(p, "\u041A\u0443\u043F\u043B\u0435\u043D\u043E");
            } else note(p, "\u041F\u0440\u043E\u0432\u0435\u0440\u044C \u0443\u0440\u043E\u0432\u0435\u043D\u044C, \u0441\u043B\u043E\u0442\u044B \u0438 \u0431\u0430\u043B\u0430\u043D\u0441");
          }
          refreshBag(p);
          if (act === "wing" || act === "fly") {
            if (!p.owned || !p.clip && !reload(p, p.roundType)) {
              note(p, "\u041A\u0443\u043F\u0438 \u043E\u0440\u0443\u0436\u0438\u0435, \u043C\u0430\u0433\u0430\u0437\u0438\u043D \u0438 \u043F\u0430\u0442\u0440\u043E\u043D\u044B");
              continue;
            }
          }
        }
        if (!settings.native && act === "buy") buy(p, u.i);
        if (act === "wing" || act === "fly") launch(p, act === "fly");
        if (act === "seat") {
          let q = s.ps.find(
            (q2) => q2 !== p && q2.t === p.t && q2.state === "base" && (q2.heli || q2.fast)
          );
          p.seat = p.seat != null ? null : q?.id;
          note(
            p,
            p.seat != null ? "\u041C\u0435\u0441\u0442\u043E \u0437\u0430\u043D\u044F\u0442\u043E \xB7 \u0436\u0434\u0451\u043C \u0432\u044B\u043B\u0435\u0442" : "\u041D\u0435\u0442 \u0431\u0440\u043E\u043D\u0438 \u043C\u0435\u0441\u0442\u0430"
          );
        }
        continue;
      }
      if (p.state === "air") {
        if (p.pilot === p.id && u.r) {
          let x2 = p.end.x - Math.sign(base(p.t).z) * dt * u.r * 5, z2 = p.end.z + Math.sign(base(p.t).x) * dt * u.r * 5;
          if (Math.hypot(x2, z2) < radius - 8 && !walls.some((b) => inside({ x: x2, z: z2 }, b, 1)))
            Object.assign(p.end, { x: x2, z: z2 });
        }
        let k = Math.min(1, dt / p.left);
        p.x += (p.end.x - p.x) * k;
        p.z += (p.end.z - p.z) * k;
        if (settings.native) {
          let f2 = p.left / (quick ? p.air ? 3 : 6 : p.air ? p.duration || 90 : 180);
          p.y = 500 * Math.min(1, Math.pow(f2, 0.54));
        }
        p.y *= 1 - k;
        if ((p.left -= dt) <= 0) {
          if (layout) {
            let origin = { x: p.x, z: p.z };
            for (let i = 1; i < 600 && nearby(p).some((b) => inside(p, b, 0.7)); i++) {
              p.x = origin.x + Math.sin(i * 2.4) * i * 0.25;
              p.z = origin.z + Math.cos(i * 2.4) * i * 0.25;
            }
          }
          p.state = "land";
          p.y = 0;
          if (p.air && p.pilot === p.id) earn(p, 100, 3, 80);
          if (p.pilot !== p.id) p.delivery = p.pilot;
        }
        continue;
      }
      if (p.state === "down") {
        if ((p.wait -= dt) <= 0 || act === "give") resp(p);
        continue;
      }
      if (p.delivery != null && dist(p, z) < 40) {
        let driver = s.ps[p.delivery];
        if (!driver.bot) earn(driver, 200, 3);
        delete p.delivery;
      }
      if (p.bot) {
        if (!p.brain || (p.brain -= dt) <= 0) {
          p.brain = ai.delay * (1 + Math.random() * 0.4);
          let best = ai.sight;
          p.enemy = null;
          for (let q2 of s.ps)
            if (q2.t !== p.t && q2.state === "land") {
              let d = dist(q2, p);
              if (d < best && (!q2.camo || d < 30 || q2.noiseTime > s.clock)) {
                best = d;
                p.enemy = q2.id;
              }
            }
        }
        let q = s.ps[p.enemy], ang = Math.atan2(p.x - z.x, p.z - z.z) + Math.sin(s.clock + p.id) * 0.65;
        if (p.avoid > s.clock) ang += 1.38;
        if (q?.state === "land") {
          p.a = Math.atan2(p.x - q.x, p.z - q.z);
          p.v = Math.atan2(q.y - p.y + (q.eye ?? 1.6) * 0.69 - 1.6, dist(p, q));
        } else p.a = ang;
        u = {
          f: Math.cos(ang - p.a),
          r: -Math.sin(ang - p.a),
          fire: q?.state === "land" && Math.random() < ai.fire
        };
        if (dist(p, z) < 22) {
          u.f *= 0.25;
          u.r *= 0.25;
        }
      }
      let pace = p.stance ? pose(p, act, u, dt, s.clock) : u.run ? 9 : 6;
      let f = facing(p), l = Math.max(1, Math.hypot(u.f || 0, u.r || 0)), speed = pace * (p.bot ? ai.movement : 1) * (1 + 0.04 * p.skills[0]) * (p.armor ? 0.86 : 1) * (1 - weight(p) * 5e-3) * dt / l;
      let dx = (f.x * (u.f || 0) - f.z * (u.r || 0)) * speed, dz = (f.z * (u.f || 0) + f.x * (u.r || 0)) * speed;
      if (p.stance === "slide") {
        dx = -Math.sin(p.slideAngle) * speed * l;
        dz = -Math.cos(p.slideAngle) * speed * l;
      }
      let blocked = () => rad(p) > radius - 1 || nearby(p).concat(dynamic).some(
        (b) => b.y < p.y + (p.eye ?? 1.6) + 0.15 && b.y + b.h > p.y + 0.26 && inside(p, b, 0.42)
      );
      let x = p.x, zz = p.z;
      p.x += dx;
      if (blocked()) p.x = x;
      p.z += dz;
      if (blocked()) p.z = zz;
      if (p.stance === "slide" && Math.hypot(p.x - x, p.z - zz) < 0.02) p.stance = "crouch";
      if (p.bot && dist(p, z) > 40 && Math.hypot(p.x - x, p.z - zz) < 0.05) {
        if (!settings.native) p.x += Math.sign(p.z || 1) * 0.01;
        p.avoid = s.clock + 1.1;
      }
      if (p.y && !s.bs.some((b) => b.kind === 1 && b.stage === 3 && inside(p, b, 0)))
        p.y = 0;
      if (!p.bot) {
        p.walk += Math.hypot(p.x - x, p.z - zz);
        if (p.walk >= 500) {
          p.walk -= 500;
          earn(p, 100, 0, 10);
        }
        if (act === "hq") {
          let a = ahead(p, 2.5);
          if (!p.kit || !p.hammer) note(p, "\u041D\u0443\u0436\u043D\u044B \u041F\u0428\u041A \u0438 \u043C\u043E\u043B\u043E\u0442\u043E\u043A");
          else if (s.bs.some((b) => b.t === p.t && b.kind === -1))
            note(p, "\u0423 \u043A\u043E\u043C\u0430\u043D\u0434\u044B \u0443\u0436\u0435 \u0435\u0441\u0442\u044C \u041F\u0428\u041A");
          else if (rad(a) > radius - 2 || walls.some((b) => inside(a, b, 1.3)))
            note(p, "\u041D\u0430\u0439\u0434\u0438 \u0441\u0432\u043E\u0431\u043E\u0434\u043D\u043E\u0435 \u043C\u0435\u0441\u0442\u043E");
          else {
            s.bs.push({
              ...a,
              id: serial++,
              t: p.t,
              kind: -1,
              w: 2,
              h: 2,
              d: 2,
              y: 0,
              stock: []
            });
            p.kit = false;
            earn(p, 100, 2);
          }
        }
        if (act === "plan") p.plan = (p.plan + 1) % plans.length;
        if (act === "build") build(p);
        interact(p, { ...u, action: act }, dt);
        if (settings.native) {
          if (act === "gun") p.hand = "gun";
          if (act === "medical") {
            if (!p.med && !p.bandage) note(p, "\u041A\u0443\u043F\u0438 \u0431\u0438\u043D\u0442 \u0438\u043B\u0438 \u043C\u0435\u0434\u0441\u0443\u043C\u043A\u0443 \u043D\u0430 \u0431\u0430\u0437\u0435");
            else p.hand = p.bandage && (p.hand !== "bandage" || !p.med) ? "bandage" : "med";
          }
          if (act === "drop" || act === "stack") {
            const row = remove(p, u.i, act === "stack");
            if (row) {
              let at = ahead(p, 1.25);
              if (rad(at) > radius - 1 || walls.some((b) => inside(at, b, 0.25))) at = { x: p.x, z: p.z };
              s.loot.push({ ...row, ...at, id: serial++, y: p.y });
              note(p, "\u041D\u0430 \u0437\u0435\u043C\u043B\u0435 \xB7 " + row.name + " \xD7" + row.n);
            }
          }
          const reachable = (q) => Math.abs(p.y - q.y) < 1.9 && dist(p, q) < 3.6;
          const ground = s.loot.filter(reachable).sort((a, b) => dist(p, a) - dist(p, b));
          p.nearItem = ground[0]?.name || "";
          if (act === "take") {
            const row = ground.find((b) => collect(p, b));
            if (row) {
              s.loot = s.loot.filter((b) => b !== row);
              note(p, "\u041F\u043E\u0434\u043E\u0431\u0440\u0430\u043D\u043E \xB7 " + row.name);
            } else note(p, ground.length ? "\u0420\u044E\u043A\u0437\u0430\u043A \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D" : "\u0420\u044F\u0434\u043E\u043C \u043D\u0435\u0442 \u043F\u0440\u0435\u0434\u043C\u0435\u0442\u043E\u0432");
          }
          const ally = s.ps.filter((q) => q !== p && q.t === p.t && q.state === "land" && q.hp < 100 && reachable(q) && (q.x - p.x) * f.x + (q.z - p.z) * f.z >= 0.52 * dist(p, q)).sort((a, b) => dist(p, a) - dist(p, b))[0];
          p.allyHP = ally ? Math.ceil(ally.hp) : -1;
          if (act === "heal" || act === "self") {
            const q = act === "self" ? p : ally;
            if (!["med", "bandage"].includes(p.hand) || !p[p.hand]) note(p, "\u0412\u043E\u0437\u044C\u043C\u0438 \u043A\u0443\u043F\u043B\u0435\u043D\u043D\u044B\u0439 \u0431\u0438\u043D\u0442 \u0438\u043B\u0438 \u043C\u0435\u0434\u0441\u0443\u043C\u043A\u0443 [5]");
            else if (!q) note(p, "\u041F\u043E\u0434\u043E\u0439\u0434\u0438 \u043A \u0440\u0430\u043D\u0435\u043D\u043E\u043C\u0443 \u0441\u043E\u044E\u0437\u043D\u0438\u043A\u0443 \u0438 \u043F\u043E\u0441\u043C\u043E\u0442\u0440\u0438 \u043D\u0430 \u043D\u0435\u0433\u043E");
            else if (q.hp >= 100) note(p, "\u0417\u0434\u043E\u0440\u043E\u0432\u044C\u0435 \u043F\u043E\u043B\u043D\u043E\u0435");
            else {
              let n = Math.min(100 - q.hp, (p.hand === "med" ? 65 : 25) + p.skills[1] * 5);
              q.hp += n;
              if (q !== p) earn(p, 85, 1);
              note(p, (q === p ? "\u0421\u0430\u043C\u043E\u043B\u0435\u0447\u0435\u043D\u0438\u0435" : "\u0421\u043E\u044E\u0437\u043D\u0438\u043A") + " +" + Math.ceil(n) + " HP");
              if (!--p[p.hand]) p.hand = "gun";
            }
          }
          p.items = contents(p);
        }
        if (!settings.native && act === "heal" && p.med) {
          let q = s.ps.find(
            (q2) => q2 !== p && q2.state === "land" && q2.t === p.t && dist(p, q2) < 5 && q2.hp < 100
          ) || p;
          if (q.hp < 100) {
            p.med--;
            q.hp = Math.min(100, q.hp + 55 + 5 * p.skills[1]);
            if (q !== p) earn(p, 85, 1);
          }
        }
        if (act === "grenade" && p.frag) {
          p.frag--;
          blast(p, ahead(p, 18), 7, 60);
        }
        if (act === "bomb" && p.bomb) {
          p.bomb--;
          blast(p, ahead(p, 4), 5, 250);
        }
      }
      const native = settings.native && !p.bot;
      let g = native ? models[p.gun] : guns[p.gun];
      if (native) {
        p.slots = used(p);
        if (act === "type") p.roundType = (p.roundType + 1) % 3;
        if (act === "reload" && p.hand === "gun" && !p.reload) p.reload = 1.6;
        if (p.reload && (p.reload -= dt) <= 0) {
          if (!reload(p, p.roundType)) note(p, "\u041D\u0435\u0442 \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0435\u0433\u043E \u043C\u0430\u0433\u0430\u0437\u0438\u043D\u0430 \u0438\u043B\u0438 \u043F\u0430\u0442\u0440\u043E\u043D\u043E\u0432");
          p.reload = 0;
        }
      } else {
        if ((act === "reload" || !p.clip) && !p.reload && p.ammo && p.clip < g[3])
          p.reload = 1.6;
        if (p.reload && (p.reload -= dt) <= 0) {
          let n = Math.min(g[3] - p.clip, p.ammo);
          p.clip += n;
          if (!p.bot) p.ammo -= n;
          p.reload = 0;
        }
      }
      if (u.fire && (!native || p.hand === "gun") && p.cd <= 0 && !p.reload && (p.clip || p.hammer)) {
        let b = !p.bot && s.bs.find(
          (b2) => b2.t === p.t && b2.kind >= 0 && b2.stage < 3 && dist(b2, p) < 7 && dist(
            p,
            s.bs.find((a) => a.id === b2.parent)
          ) <= 40 && ray(p, {
            ...marks(b2)[b2.hits],
            y: b2.h - 0.32,
            w: 0.85,
            d: 0.85,
            h: 0.85
          }) < 8
        );
        let m = b && marks(b)[b.hits];
        if (m && p.hammer && ray(p, { ...m, y: m.y - 0.4, w: 0.85, d: 0.85, h: 0.85 }) < 8) {
          p.cd = 0.22;
          if (++b.hits === 2) {
            b.hits = 0;
            b.stage++;
            b.h = b.stage === 3 ? plans[b.kind][2] : 0.25 + b.stage * 0.5;
            if (b.stage === 3) earn(p, plans[b.kind][5], 2);
          }
          continue;
        }
        if (!p.clip) continue;
        if (native) {
          const recoil = shot(p, false);
          p.shots++;
          p.kick = recoil.kick;
          p.drift = recoil.drift;
          p.noiseTime = s.clock + recoil.noise;
        } else p.clip--;
        p.cd = p.bot ? ai.cooldown : native ? g[4] : g[2];
        if (!p.bot) p.xp[0]++;
        let best = 250, target;
        for (let q of s.ps)
          if (q.state === "land" && q.t !== p.t) {
            let d = ray(p, {
              x: q.x,
              z: q.z,
              y: q.y,
              w: 0.96,
              h: (q.eye ?? 1.6) + 0.3,
              d: q.stance === "prone" ? 1.8 : 0.96,
              a: q.stance === "prone" ? q.a : 0
            });
            if (d < best) {
              best = d;
              target = q;
            }
          }
        if (target && !walls.some((b2) => Math.abs(b2.x - p.x) < best + b2.w + b2.d && Math.abs(b2.z - p.z) < best + b2.w + b2.d && ray(p, b2) < best) && (!p.bot || Math.random() < ai.accuracy)) {
          const modifier = native ? target.armor ? [0.7, 0.95, 0.48][p.load.type] / 0.7 : [1, 0.9, 1.18][p.load.type] : 1;
          hurt(p, target, p.bot ? 10 : native ? g[3] * modifier : g[1]);
          p.hit = s.clock + 0.16;
        }
        if (!p.bot || Math.random() < 0.12)
          s.fx.push({
            x: p.x,
            z: p.z,
            y: p.y + (p.eye ?? 1.6) - 0.15,
            a: p.a,
            v: p.v,
            life: 0.09,
            len: best
          });
      }
    }
    if (preparing) return;
    let count = [0, 0, 0, 0];
    for (let p of s.ps)
      if (p.state === "land" && dist(p, z) <= 40) count[p.t]++;
    z.count = count;
    let max = Math.max(...count), t = count.indexOf(max);
    if (count.lastIndexOf(max) !== t) t = -1;
    if (t !== z.team) {
      z.time = 0;
      z.team = t;
    }
    if (t >= 0 && (z.time += dt) >= 10) {
      s.score[t]++;
      z.time = 0;
      for (let p of s.ps)
        if (p.state === "land" && p.t === t && dist(p, z) <= 40)
          earn(p, 55, 0, 20);
    }
    if (Math.max(...s.score) >= s.goal) {
      s.win = s.score.indexOf(Math.max(...s.score));
      s.reset = s.clock + 12;
    }
  }
  return {
    s,
    tick,
    join,
    spawn,
    input(id, u) {
      inputs[id] = u;
    }
  };
}

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);

// bots.js
var server = new import_websocket_server.default({ port: Number(process.argv[2] || 8796), host: "127.0.0.1" });
var timer = setTimeout(() => process.exit(), 6e4);
server.once("connection", (client) => {
  clearTimeout(timer);
  let w, id, input = {}, actions = [];
  client.on("close", () => process.exit());
  client.on("message", (raw) => {
    const u = JSON.parse(raw);
    if (!w) {
      w = world(true, { difficulty: u.difficulty, native: true, waitForLaunch: true, map: u.map });
      id = w.join(0, u.profile || void 0).id;
      return;
    }
    input = u;
    if (u.action) actions.push({ action: u.action, i: u.i || 0 });
  });
  setInterval(() => {
    if (!w) return;
    w.input(id, { ...input, action: null, ...actions.shift() });
    w.tick(0.05);
    const ps = w.s.ps.map(({ id: id2, x, y, z, t, a, state }) => ({ id: id2, x, y, z, t, a, state }));
    if (client.bufferedAmount < 3e4) client.send(JSON.stringify([{ ...w.s, ps }, w.s.ps[id]]));
  }, 50);
});
