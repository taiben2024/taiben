module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  
  const { prompt, role } = req.body;
  
  // 这里写死了你的风格和长度要求，AI 绝对不敢敷衍
  const systemPrompt = `你是一个顶级的声控电台台本编剧。请根据用户的指令，写一篇第一人称视角的直播台本。
  
【角色设定】：${role}
【剧情指令】：${prompt}

【必须严格遵守的规则】：
1. 必须以第一人称“我”对“你”说话的口吻写，禁止第三人称旁白。
2. 必须包含大量括号里的神态/动作/音效提示，例如（笑）、（凑近耳朵）、（低声）、（被子摩擦声），这是声控主播的灵魂。
3. 必须有大量的语气词和生活化的碎碎念，例如“哎呀”、“唔”、“好啦好啦”、“你这个人哦”。
4. 篇幅必须极长！字数必须在800-1200字以上，要有丰富的细节和情绪铺垫，不能随便几句话敷衍。
5. 直接输出台本正文，不要写“好的，这是您的台本”这种废话。

请现在开始写：`;

  try {
    const r = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}` // 从环境变量读取
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `请生成台本：${prompt}` }
        ],
        temperature: 0.9
      })
    });

    if (!r.ok) return res.status(500).json({ error: 'AI 余额不足或接口报错' });
    const data = await r.json();
    return res.status(200).json({ text: data.choices[0].message.content });
  } catch (e) {
    return res.status(500).json({ error: '生成失败，请稍后再试' });
  }
};