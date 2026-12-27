// 本地打包已压缩的 PNG 和项目清单。ZIP32 / STORE，不重复压缩图片。
(function () {
  'use strict';
  const crcTable = Uint32Array.from({length: 256}, (_, n) => {
    for (let i = 0; i < 8; i++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
    return n;
  });
  async function crc32(blob) {
    let crc = 0xffffffff;
    const chunk = 4 * 1024 * 1024;
    for (let start = 0; start < blob.size; start += chunk) {
      const bytes = new Uint8Array(await blob.slice(start, start + chunk).arrayBuffer());
      for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  window.packZip = async function packZip(files) {
    if (!Array.isArray(files) || files.length >= 0xffff) throw new Error('每个压缩包最多包含 65534 个文件');
    const parts = [], directory = [], names = new Set(), encode = new TextEncoder();
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = (Math.max(0, Math.min(127, now.getFullYear() - 1980)) << 9)
      | ((now.getMonth() + 1) << 5) | now.getDate();
    let offset = 0, directorySize = 0;
    for (const {name, data} of files) {
      if (typeof name !== 'string' || /[\0\\:]/.test(name) || name.split('/').some(p => !p || p === '.' || p === '..')) {
        throw new Error('压缩包中的文件名无效');
      }
      if (names.has(name)) throw new Error('压缩包内文件重名，请检查镜头编号');
      names.add(name);
      const path = encode.encode(name);
      if (path.length > 0xffff) throw new Error('文件名过长，请缩短场景或镜头名');
      const blob = typeof data === 'string' ? new Blob([data]) : data;
      if (!(blob instanceof Blob)) throw new TypeError('无法读取要打包的文件');
      const entrySize = 30 + path.length + blob.size;
      directorySize += 46 + path.length;
      if (offset + entrySize + directorySize + 22 >= 0xffffffff) throw new Error('压缩包不能达到 4 GiB，请分批导出');

      const local = new DataView(new ArrayBuffer(30 + path.length));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(6, 0x800, true); // UTF-8 文件名。压缩方式字段保持 0。
      local.setUint16(10, time, true);
      local.setUint16(12, date, true);
      local.setUint32(14, await crc32(blob), true);
      local.setUint32(18, blob.size, true);
      local.setUint32(22, blob.size, true);
      local.setUint16(26, path.length, true);
      new Uint8Array(local.buffer, 30).set(path);
      parts.push(local, blob);

      const central = new DataView(new ArrayBuffer(46 + path.length));
      central.setUint32(0, 0x02014b50, true);
      central.setUint16(4, 20, true);
      new Uint8Array(central.buffer, 6, 26).set(new Uint8Array(local.buffer, 4, 26));
      central.setUint32(42, offset, true);
      new Uint8Array(central.buffer, 46).set(path);
      directory.push(central);
      offset += entrySize;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, directory.length, true);
    end.setUint16(10, directory.length, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return new Blob(parts.concat(directory, end), {type: 'application/zip'});
  };
})();
