/**
 * 调用后端 /api/chat 的流式接口。
 * 后端以 SSE 形式返回：data: {"delta": "..."} / data: {"done": true}
 */
export async function streamChat({ messages, model, signal, onDelta }) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: messages.map(({ role, content }) => ({ role, content })),
      model: model || undefined,
    }),
    signal,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || '请求失败，请稍后重试。');
  }

  if (!response.body) {
    throw new Error('当前浏览器不支持流式响应。');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let reply = '';
  let meta = {};

  const consume = (block) => {
    const line = block.trim();
    if (!line.startsWith('data:')) return;
    const raw = line.slice(5).trim();
    if (!raw) return;

    let event;
    try {
      event = JSON.parse(raw);
    } catch {
      return;
    }

    if (event.error) {
      throw new Error(event.error);
    }
    if (event.delta) {
      reply += event.delta;
      onDelta?.(event.delta, reply);
    }
    if (event.done) {
      meta = {
        model: event.model,
        totalDuration: event.totalDuration,
        evalCount: event.evalCount,
      };
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index;
    while ((index = buffer.indexOf('\n\n')) >= 0) {
      consume(buffer.slice(0, index));
      buffer = buffer.slice(index + 2);
    }
  }
  buffer += decoder.decode();
  if (buffer.trim()) consume(buffer);

  if (!reply) {
    throw new Error('模型返回了空内容，请稍后重试。');
  }

  return { reply, ...meta };
}
