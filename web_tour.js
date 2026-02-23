import http from "k6/http";
import { parseHTML } from 'k6/html';
import { group, check } from 'k6';
import { SharedArray } from 'k6/data';

import { pickDifferentCities, params } from './lib/helpers.js';

const BASE_URL = "http://webtours.load-test.ru:1080"

export const options = {
  vus: 5,
  duration: '3s',
};


let userSession = null;

const usersList = new SharedArray('get Users', function () {
  const file = JSON.parse(open('./test_data/users.json'));
  return file.users;
});

const randomUser = usersList[Math.floor(Math.random() * usersList.length)];

let route = null;
let departDate = null;
let returnDate = null;
let outboundFlight = null;


export function welcome_page() {
  http.get(`${BASE_URL}/cgi-bin/welcome.pl?signOff=true`);

  let url = http.url`${BASE_URL}/cgi-bin/nav.pl?in=home`; 
  let resp = http.request("GET", url, null, params);
  check(resp, { "Welcome status equals 200": (r) => r.status === 200 });

  let doc = parseHTML(resp.body);
  let sessionEl = doc.find('input[type="hidden"][name="userSession"]');
  userSession = sessionEl.first().attr('value');

}

export function login() {
  let loginData = {
    userSession: userSession,
    userName: randomUser.userName,
    password: randomUser.password,
    JSFormSubmit: 'off'
  }
  const resp = http.post(
    `${BASE_URL}/cgi-bin/login.pl`,
    loginData,
    params
  )
  check(resp, { "Login status equals 200": (r) => r.status === 200 });
}

export function getFlights() {
  let resp = http.get(`${BASE_URL}/cgi-bin/reservations.pl?page=welcome`);
  check(resp, { "Get Flights status equals 200": (r) => r.status === 200 });

  let doc = parseHTML(resp.body);

  let departureCities = [];
  let departSelect = doc.find('select[name="depart"]');

  departSelect.find('option').each((i, element) => {
    const city = element.textContent().trim();
    if (city) {
      departureCities.push(city);
    }
  });

  let arrivalCities = [];
  let arriveSelect = doc.find('select[name="arrive"]');
  arriveSelect.find('option').each((i, element) => {
    let city = element.textContent().trim();
    if (city) {
      arrivalCities.push(city);
    }
  });

  let extractedDepartDate = doc.find('input[name="departDate"]')
    .attr('value')
    ?.trim();


  let extractedreturnDate = doc.find('input[name="returnDate"]')
    .attr('value')
    ?.trim();

  route = pickDifferentCities(departureCities, arrivalCities)
  departDate = extractedDepartDate;
  returnDate = extractedreturnDate;

}

export function selectFlight() {


  let flightDetails = {
    advanceDiscount: '0',
    depart: route.departure,        // из pickDifferentCities
    departDate: departDate,         // из extractFormData  
    arrive: route.arrival,          // из pickDifferentCities
    returnDate: returnDate,         // из extractFormData
    numPassengers: '1',
    seatPref: 'None',
    seatType: 'Coach',
    'findFlights.x': '75',
    'findFlights.y': '5',
    '.cgifields': ['roundtrip', 'seatType', 'seatPref']
  };

  let resp = http.post(`${BASE_URL}/cgi-bin/reservations.pl`, flightDetails, params);
  check(resp, { "Select Flight status equals 200": (r) => r.status === 200 });

  let doc = parseHTML(resp.body);

  const outboundFlights = doc.find('input[name="outboundFlight"]');

  let randomOutboundFlightIdx = [Math.floor(Math.random() * outboundFlights.length)];
  outboundFlight = outboundFlights.eq(randomOutboundFlightIdx).attr('value');

}

export function paymentDatalis() {
  let paymentDetails = {
    outboundFlight: outboundFlight,
    numPassengers: '1',
    advanceDiscount: '0',
    seatType: 'Coach',
    seatPref: 'None',
    'reserveFlights.x': '44',
    'reserveFlights.y': '18'
  };

  let resp = http.post(`${BASE_URL}/cgi-bin/reservations.pl`, paymentDetails, params);
  check(resp, { "Payment Details status equals 200": (r) => r.status === 200 });

}

export function commitPayment() {

  let paymentDetails = {
    // Даныне пассажира
    firstName: 'Jeffrey1',
    lastName: 'Lebowski1',
    address1: 'LA',
    address2: '11111',
    pass1: 'Jeffrey1 Lebowski1',

    // Данные карты
    creditCard: '123456',
    expDate: '00',
    oldCCOption: '',


    numPassengers: '1',
    seatType: 'Coach',
    seatPref: 'None',
    outboundFlight: outboundFlight,
    advanceDiscount: '0',
    returnFlight: '',

    // Чекбоксы и кнопки
    JSFormSubmit: 'off',
    'buyFlights.x': '62',
    'buyFlights.y': '9',

    // CGI поля
    '.cgifields': 'saveCC'

  };

  let resp = http.post(`${BASE_URL}/cgi-bin/reservations.pl`, paymentDetails, params);
  check(resp, { "Commit Payment status equals 200": (r) => r.status === 200 });

}


export default function () {
  group('Welcome Page', () => { welcome_page(); });
  group('Login', () => { login(); });
  group('Get Flights', () => { getFlights(); });
  group('Select Flight', () => { selectFlight(); });
  group('Payment Details', () => { paymentDatalis(); });
  group('Commit Payment', () => { commitPayment(); });
  group('Welcome Page', () => { welcome_page(); });

}