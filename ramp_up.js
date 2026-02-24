import http from 'k6/http';
import {check, group } from 'k6';


const ya_ru_rpm = 60
const www_ru_rpm = 120

const ya_ru_max_rpm = Math.round(ya_ru_rpm * 1.2);
const www_ru_max_rpm = Math.round(www_ru_rpm * 1.2);


export const options = {
  scenarios: {
    ya_ru: {
      executor: 'ramping-arrival-rate',
      preAllocatedVUs: 5,
      startRate: 0,
      timeUnit: '1m',
      stages: [
        { duration: '5m', target: ya_ru_rpm },
        { duration: '10m', target: ya_ru_rpm },
        { duration: '5m', target: ya_ru_max_rpm },
        { duration: '10m', target: ya_ru_max_rpm },
      ],
      exec: 'requestYaRu'  
    },
    www_ru: {
      executor: 'ramping-arrival-rate',
      preAllocatedVUs: 10,
      startRate: 0,
      timeUnit: '1m',
      stages: [
        { duration: '5m', target: www_ru_rpm },
        { duration: '10m', target: www_ru_rpm },
        { duration: '5m', target: www_ru_max_rpm },
        { duration: '10m', target: www_ru_max_rpm },
      ],
      exec: 'requestWwwRu'  
    },
  },
};

export function requestYaRu() {
  group('ya.ru Load Test', () => {
    const res = http.get('https://ya.ru');
    check(res, {'ya.ru status 200': (r) => r.status === 200});
  });
  
}

export function requestWwwRu() {
  group('www.ru Load Test', () => {
     
    const res = http.get('http://www.ru');
    check(res, {'www.ru status 200': (r) => r.status === 200 });
  });
}

