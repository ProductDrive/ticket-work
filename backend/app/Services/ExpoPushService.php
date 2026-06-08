<?php

namespace App\Services;

use App\Models\DeviceToken;
use Illuminate\Support\Facades\Http;

class ExpoPushService
{
    private string $expoApiUrl = 'https://exp.host/--/api/v2/push/send';

    public function sendToUser(int $userId, string $title, string $body, array $data = []): void
    {
        $tokens = DeviceToken::where('user_id', $userId)
            ->where('is_active', true)
            ->pluck('token')
            ->toArray();

        if (empty($tokens)) return;

        $messages = array_map(fn($token) => [
            'to' => $token,
            'title' => $title,
            'body' => $body,
            'data' => $data,
            'sound' => 'default',
            'priority' => 'high',
        ], $tokens);

        foreach (array_chunk($messages, 100) as $chunk) {
            try {
                Http::withHeaders(['Content-Type' => 'application/json'])
                    ->post($this->expoApiUrl, $chunk);
            } catch (\Exception $e) {
                report($e);
            }
        }
    }

    public function sendToToken(string $token, string $title, string $body, array $data = []): void
    {
        try {
            Http::withHeaders(['Content-Type' => 'application/json'])
                ->post($this->expoApiUrl, [[
                    'to' => $token,
                    'title' => $title,
                    'body' => $body,
                    'data' => $data,
                    'sound' => 'default',
                    'priority' => 'high',
                ]]);
        } catch (\Exception $e) {
            report($e);
        }
    }
}
