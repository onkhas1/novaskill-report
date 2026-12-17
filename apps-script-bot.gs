/**
 * Google Apps Script для Задачи №2 (LENIVINS.AI):
 * Telegram-бот @iloyou2607_bot -> запись email на лист "Задача 2" в Google Таблице.
 *
 * Вставьте свой токен бота вместо "YOUR_BOT_TOKEN" перед развёртыванием.
 */

const BOT_TOKEN = "YOUR_BOT_TOKEN";
const TELEGRAM_API = "https://api.telegram.org/bot" + BOT_TOKEN;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

/**
 * Однократно запустите эту функцию вручную, чтобы оформить листы "Задание №1" и "Задача 2".
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Лист "Задание №1"
  let sheet1 = ss.getSheetByName("Задание №1") || ss.getSheets()[0];
  sheet1.setName("Задание №1");
  sheet1.clear();
  sheet1.getRange("A1:B5").setValues([
    ["Пункт задания", "Значение"],
    ["1. Опубликованная страница (без регистрации)", "https://onkhas1.github.io/novaskill-report/"],
    ["2. Исходный код (GitHub)", "https://github.com/onkhas1/novaskill-report"],
    [
      "3. Краткий вывод (2–4 предложения)",
      "Переходить на собственный отдел продаж стоит поэтапно: за лето поток вырос на 91% (горячие заявки — на 100%), при этом 64% обращений приходят с 18:30 до 22:30, а медиана первого ответа на аутсорсе составляет 8 ч 40 мин. Сначала стоит забрать внутрь горячие заявки (конверсия в оплату 43% против 7% у тёплых) и вечерний прайм-тайм с SLA до 15 минут. Для покрытия 48 полезных часов в день нужно 7 человек в смене — то есть 10 менеджеров базового штата 5/2 и 12 человек с учётом резерва на отпуска, болезни и пики запусков."
    ],
    [
      "4. Фактическое время и AI-инструменты",
      "Время работы: ~60 минут. Инструменты: Cursor / Antigravity (Gemini + Claude), GitHub Pages, Google Apps Script."
    ]
  ]);
  sheet1.getRange("A1:B1").setFontWeight("bold").setBackground("#F2F0EA");
  sheet1.setColumnWidth(1, 320);
  sheet1.setColumnWidth(2, 680);
  sheet1.getRange("A1:B5").setWrap(true).setVerticalAlignment("top");

  // Лист "Задача 2"
  let sheet2 = ss.getSheetByName("Задача 2") || ss.insertSheet("Задача 2");
  if (sheet2.getLastRow() === 0) {
    sheet2.getRange("A1:D1").setValues([["Дата и время", "Email", "Telegram", "Исходное сообщение"]]);
    sheet2.getRange("A1:D1").setFontWeight("bold").setBackground("#F2F0EA");
    sheet2.setColumnWidth(1, 180);
    sheet2.setColumnWidth(2, 260);
    sheet2.setColumnWidth(3, 180);
    sheet2.setColumnWidth(4, 320);
  }
}

/**
 * Webhook-обработчик входящих сообщений от Telegram.
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput("ok");
    }

    const update = JSON.parse(e.postData.contents);
    const msg = update.message || update.edited_message;
    if (!msg || !msg.chat || !msg.text) {
      return ContentService.createTextOutput("ok");
    }

    const chatId = msg.chat.id;
    const text = String(msg.text).trim();
    const user = msg.from || {};
    const sender = user.username
      ? "@" + user.username
      : [user.first_name, user.last_name].filter(Boolean).join(" ") || String(chatId);

    if (text === "/start") {
      sendMessage(
        chatId,
        "Привет! Отправь мне любой email, и я сразу запишу его в Google Таблицу на лист «Задача 2»."
      );
      return ContentService.createTextOutput("ok");
    }

    const match = text.match(EMAIL_REGEX);
    if (!match) {
      sendMessage(
        chatId,
        "Не нашёл email в сообщении. Пришли адрес вида name@example.com, чтобы я сохранил его в таблицу."
      );
      return ContentService.createTextOutput("ok");
    }

    const email = match[0].toLowerCase();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("Задача 2") || ss.insertSheet("Задача 2");

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Дата и время", "Email", "Telegram", "Исходное сообщение"]);
    }

    const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
    sheet.appendRow([now, email, sender, text]);

    sendMessage(chatId, "Готово! Email " + email + " записан в лист «Задача 2».");
    return ContentService.createTextOutput("ok");
  } catch (err) {
    return ContentService.createTextOutput("error: " + err.message);
  }
}

function sendMessage(chatId, text) {
  UrlFetchApp.fetch(TELEGRAM_API + "/sendMessage", {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      chat_id: chatId,
      text: text
    }),
    muteHttpExceptions: true
  });
}

/**
 * Привязка вебхука после публикации Web App:
 * передайте URL развёртывания или вставьте его ниже и запустите setWebhook().
 */
function setWebhook(webAppUrl) {
  const targetUrl = webAppUrl || "PASTE_WEB_APP_URL_HERE";
  const res = UrlFetchApp.fetch(
    TELEGRAM_API + "/setWebhook?url=" + encodeURIComponent(targetUrl),
    { muteHttpExceptions: true }
  );
  Logger.log(res.getContentText());
}
