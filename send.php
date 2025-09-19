<?php
header('Content-Type: application/json');

// 🔧 Настройки безопасности и логирования
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

// 🔐 Токен и ID чата
$token = '7346261335:AAH--MeAb2Fi6v_NE33zqEpQ7E58WmWylBo';
$chat_id = '445931309';

// 📥 Получение данных
$data = json_decode(file_get_contents('php://input'), true);

// 🛡️ Проверка входящих данных
if (!isset($data['name'], $data['phone'], $data['message'])) {
    echo json_encode(['ok' => false, 'error' => 'Отсутствуют обязательные поля']);
    exit;
}

// 🧼 Очистка
$name = htmlspecialchars(trim($data['name']));
$phone = htmlspecialchars(trim($data['phone']));
$message = htmlspecialchars(trim($data['message']));

// ⏰ Добавляем время (по Киеву)
date_default_timezone_set('Europe/Kiev');
$time = date("d.m.Y H:i");


// 📦 Формирование текста
$text = "📩 Заявка с сайта: Электрик Вадим\n"
    . "👤 Имя: <b>$name</b>\n"
    . "📞 Телефон: <b>$phone</b>\n"
    . "📝 Сообщение: <b>$message</b>\n"
    . "🕒 Время: <b>$time</b>";

// 📤 Подготовка запроса
$url = "https://api.telegram.org/bot$token/sendMessage";
$payload = [
    'chat_id' => $chat_id,
    'text' => $text,
    'parse_mode' => 'HTML'
];

// 🧪 Попытка отправки через CURL
$response = null;
$error = null;

if (function_exists('curl_version')) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    $response = curl_exec($ch);

    if ($response === false) {
        $error = curl_error($ch);
        file_put_contents('log.txt', "CURL Error: $error\n", FILE_APPEND);
    } else {
        file_put_contents('log.txt', "Telegram Response:\n$response\n", FILE_APPEND);
    }
    curl_close($ch);
} else {
    // 🔁 Fallback: file_get_contents
    $options = [
        'http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/json\r\n",
            'content' => json_encode($payload)
        ]
    ];
    $context = stream_context_create($options);
    $response = @file_get_contents($url, false, $context);

    if ($response === false) {
        $error = 'Ошибка file_get_contents: ' . error_get_last()['message'];
        file_put_contents('log.txt', "$error\n", FILE_APPEND);
    } else {
        file_put_contents('log.txt', "Telegram Response:\n$response\n", FILE_APPEND);
    }
}

// 📋 Ответ клиенту
if ($response === false || $error) {
    echo json_encode(['ok' => false, 'error' => $error ?: 'Не удалось отправить сообщение']);
} else {
    echo json_encode(['ok' => true]);
}
