export default { async fetch(req, env) {
  const url = new URL(req.url);
  if (url.pathname === '/api/feedback') {
    if (req.method === 'GET') return Response.json({ok:true, hasAI: !!env.AI});
    try {
      const b = await req.json();
      if (!env.AI) return Response.json({ok:false,error:'no-ai'}, {status:503});
      const prompt = `You are an interview coach. Role: ${b.role||'General'}. Question: ${b.question||''}. Candidate answer: ${b.answer||''}. Reply ONLY JSON: {"score":0-100,"feedback":"2 short sentences in Roman Urdu","strength":"short","improve":"short"}`;
      const r = await env.AI.run('@cf/meta/llama-3.1-8b-instruct-fp8-fast', {messages:[{role:'user',content:prompt}], max_tokens:300});
      const text = r.response || '';
      const m = text.match(/\{[\s\S]*\}/);
      return Response.json(m ? JSON.parse(m[0]) : {score:70, feedback:text.slice(0,300), strength:'', improve:''});
    } catch(e){ return Response.json({ok:false,error:String(e)}, {status:500}); }
  }
  return env.ASSETS.fetch(req);
}}
