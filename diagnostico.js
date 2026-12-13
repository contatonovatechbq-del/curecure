// GET /api/diagnostico  -> mostra o que está configurado no servidor, SEM revelar nenhuma chave.
const BASE = 'https://api.velanipagamentos.com.br/api/v1/api-gateway';

module.exports = async (req, res) => {
  const has = (k) => Boolean(process.env[k] && String(process.env[k]).trim());
  const key = String(process.env.VELANI_SECRET_KEY || '');
  const out = {
    node: process.version,
    fetch_disponivel: typeof fetch === 'function',
    variaveis: {
      VELANI_SECRET_KEY: has('VELANI_SECRET_KEY'),
      VELANI_SECRET_KEY_formato_ok: /^sk_live_[A-Za-z0-9]+$/.test(key),
      VELANI_SECRET_KEY_tem_espaco_ou_aspas: /[\s"']/.test(key),
      WEBHOOK_URL: has('WEBHOOK_URL'),
      META_PIXEL_ID: has('META_PIXEL_ID'),
      META_CAPI_TOKEN: has('META_CAPI_TOKEN'),
      TELEGRAM: has('TELEGRAM_BOT_TOKEN') && has('TELEGRAM_CHAT_ID'),
      DISCORD: has('DISCORD_WEBHOOK_URL'),
    },
    velani: null,
  };
  if (out.fetch_disponivel && key) {
    try {
      // consulta uma transação que não existe: 404 = chave aceita, 401/403 = chave recusada
      const r = await fetch(BASE + '/v1/transactions/diagnostico-teste', { headers: { 'x-api-key': key.trim() } });
      out.velani = { status_http: r.status, chave_aceita: r.status !== 401 && r.status !== 403 };
    } catch (e) {
      out.velani = { erro_de_conexao: String(e && e.message || e) };
    }
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json(out);
};
