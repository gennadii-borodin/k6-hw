import { SharedArray } from 'k6/data';

export function pickDifferentCities(departureCities, arrivalCities) {
  if (departureCities.length === 0 || arrivalCities.length === 0) {
    throw new Error('Массивы городов не могут быть пустыми');
  }
  
  // Случайный выбор города отправления
  const departIndex = Math.floor(Math.random() * departureCities.length);
  const departCity = departureCities[departIndex];
  
  // Выбираем случайный город прибытия, который НЕ совпадает с отправлением
  let arriveIndex;
  do {
    arriveIndex = Math.floor(Math.random() * arrivalCities.length);
  } while (arrivalCities[arriveIndex] === departCity);
  
  const arriveCity = arrivalCities[arriveIndex];
  
  return {
    departure: departCity,
    arrival: arriveCity
  };
}

export const params = {
      headers: {
        "Proxy-Connection": `keep-alive`,
        "Upgrade-Insecure-Requests": `1`,
        Accept: `text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7`,        
        "Accept-Encoding": `gzip, deflate`,
        "Accept-Language": `ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7`,
      }
    };

