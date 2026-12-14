// import axios from "axios";
import fetchJsonp from "fetch-jsonp";

/**
 * 音乐播放器
 */

// 拼装音乐接口地址，并校验必要配置
const buildPlayerApiUrl = (server, type, id) => {
  const api = String(import.meta.env.VITE_SONG_API || "").trim();
  if (!api) {
    throw new Error("未配置音乐接口");
  }
  const separator = api.includes("?") ? "&" : "?";
  const query = new URLSearchParams({ server, type, id }).toString();
  return `${api}${separator}${query}`;
};

// 判断单条歌曲数据是否可用
const isValidTrack = (track) => {
  return (
    track &&
    typeof track === "object" &&
    typeof track.url === "string" &&
    track.url.trim().length > 0
  );
};

// 获取音乐播放列表
export const getPlayerList = async (server, type, id) => {
  const res = await fetch(buildPlayerApiUrl(server, type, id));
  if (!res.ok) {
    throw new Error(`音乐接口请求失败（${res.status}）`);
  }
  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0 || !isValidTrack(data[0])) {
    throw new Error("音乐接口返回的数据格式有误");
  }

  if (data[0].url.startsWith("@")) {
    // eslint-disable-next-line no-unused-vars
    const [handle, jsonpCallback, jsonpCallbackFunction, url] = data[0].url.split("@").slice(1);
    const jsonpData = await fetchJsonp(url).then((res) => res.json());
    const domain = (
      jsonpData.req_0.data.sip.find((i) => !i.startsWith("http://ws")) ||
      jsonpData.req_0.data.sip[0]
    ).replace("http://", "https://");

    return data
      .map((v, i) => ({
        name: v.name || v.title,
        artist: v.artist || v.author,
        url:
          domain && jsonpData.req_0?.data?.midurlinfo?.[i]?.purl
            ? domain + jsonpData.req_0.data.midurlinfo[i].purl
            : "",
        cover: v.cover || v.pic,
        lrc: v.lrc,
      }))
      .filter(isValidTrack);
  } else {
    return data
      .filter(isValidTrack)
      .map((v) => ({
        name: v.name || v.title,
        artist: v.artist || v.author,
        url: v.url,
        cover: v.cover || v.pic,
        lrc: v.lrc,
      }));
  }
};

/**
 * 一言
 */

// 获取一言数据
export const getHitokoto = async () => {
  const res = await fetch("https://v1.hitokoto.cn");
  if (!res.ok) {
    throw new Error(`一言接口请求失败（${res.status}）`);
  }
  return await res.json();
};

/**
 * 天气
 */

// 获取高德地理位置信息
export const getAdcode = async (key) => {
  const res = await fetch(`https://restapi.amap.com/v3/ip?key=${key}`);
  if (!res.ok) {
    throw new Error(`地区接口请求失败（${res.status}）`);
  }
  return await res.json();
};

// 获取高德地理天气信息
export const getWeather = async (key, city) => {
  const res = await fetch(
    `https://restapi.amap.com/v3/weather/weatherInfo?key=${key}&city=${city}`,
  );
  if (!res.ok) {
    throw new Error(`天气接口请求失败（${res.status}）`);
  }
  return await res.json();
};

// 获取教书先生天气 API
// https://api.oioweb.cn/doc/weather/GetWeather
export const getOtherWeather = async () => {
  const res = await fetch("https://api.oioweb.cn/api/weather/GetWeather");
  if (!res.ok) {
    throw new Error(`备用天气接口请求失败（${res.status}）`);
  }
  return await res.json();
};
