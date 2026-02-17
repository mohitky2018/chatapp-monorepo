<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessagesRead implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $senderId,
        public int $readByUserId,
        public int $count,
    ) {}

    public function broadcastOn(): array
    {
        // Notify the original sender that their messages were read
        return [
            new PrivateChannel('chat.' . $this->senderId),
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'sender_id'    => $this->senderId,
            'read_by'      => $this->readByUserId,
            'count'        => $this->count,
        ];
    }
}
