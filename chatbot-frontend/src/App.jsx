import React, { useState, useEffect, useRef } from 'react';

// ✅ التعديل الأول: تغيير الـ URL للاتصال الصحيح عبر HTTPS ومنفذ 7289
const API_URL = 'https://localhost:7289/Chatbot/Generate';

// الألوان المُعدلة (العودة للتركواز الكلاسيكي #40E0D0)
const TURQUOISE_PRIMARY = '#40E0D0';
const TURQUOISE_HOVER = '#36C4B4';
const BG_LIGHT = '#F8F8F8';
const CONTAINER_INNER_BG = '#E8F6F5';
const TEXT_DARK = '#2C3E50';
const BORDER_LIGHT = '#D5DADD';

function App() {
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'مرحبًا! أنا شُريان، مساعدك الطبي الافتراضي. يرجى ملاحظة أنني لا أُغني عن استشارة الطبيب.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const [isHovering, setIsHovering] = useState(false);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    useEffect(scrollToBottom, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = { sender: 'user', text: input.trim() };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // ✅ رد مخصص لو حد سأل "من اللي عملك"
        const normalized = userMessage.text.replace(/\s+/g, '').toLowerCase();
        if (
            normalized.includes("مينعملك") ||
            normalized.includes("العملك") ||
            normalized.includes("منالليعملك") ||
            userMessage.text.includes("من اللي عملك") ||
            userMessage.text.includes("مين عملك")
        ) {
            const botMessage = {
                sender: "bot",
                text: "اتعملت بواسطة ست طلاب من مبادرة مصر الرقمية وهم: هويدا أشرف، عبدالرحمن علاء، محمد عصام، محمود عقل، محمد ناجي، وسيف 🎓🇪🇬"
            };
            setMessages(prev => [...prev, botMessage]);
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ UserPrompt: userMessage.text }),
            });

            const data = await response.json();
            let botResponseText;

            if (response.ok) {
                botResponseText = data.response || "لم يتمكن شُريان من الرد بنص واضح.";
            } else {
                console.error("API Error:", data.Error || response.statusText);
                botResponseText = `حدث خطأ: ${data.Error || "فشل الاتصال بالخادم."}`;
            }

            const botMessage = { sender: 'bot', text: botResponseText };
            setMessages(prev => [...prev, botMessage]);

        } catch (error) {
            console.error("Network Error:", error);
            const networkError = { sender: 'bot', text: 'خطأ في الشبكة. تأكد من أن الـ .NET API يعمل على منفذ 7289 ويستخدم HTTPS.' };
            setMessages(prev => [...prev, networkError]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{
            backgroundColor: BG_LIGHT,
            color: TEXT_DARK,
            height: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontFamily: 'Segoe UI, Arial, sans-serif'
        }}>

            <div style={{
                width: '100%',
                maxWidth: '420px',
                backgroundColor: CONTAINER_INNER_BG,
                borderRadius: '20px',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.25)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: '92vh',
                border: `7px solid ${TURQUOISE_PRIMARY}`
            }}>
                <div style={{
                    backgroundColor: BG_LIGHT,
                    color: TEXT_DARK,
                    padding: '18px 15px',
                    textAlign: 'center',
                    fontSize: '1.6rem',
                    fontWeight: 'bold',
                    borderBottom: `3px solid ${TURQUOISE_PRIMARY}`
                }}>
                    شُريان - مساعد طبي 🩺
                </div>

                <div style={{
                    flexGrow: 1,
                    padding: '25px',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    {messages.map((msg, index) => (
                        <div key={index} style={{
                            marginBottom: '18px',
                            display: 'flex',
                            flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
                        }}>
                            <span style={{
                                padding: '12px 18px',
                                borderRadius: '22px',
                                maxWidth: '80%',
                                backgroundColor: msg.sender === 'user' ? TURQUOISE_PRIMARY : BG_LIGHT,
                                color: TEXT_DARK,
                                border: msg.sender === 'user' ? `1px solid ${TURQUOISE_HOVER}` : `1px solid ${BORDER_LIGHT}`,
                                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                marginLeft: msg.sender === 'bot' ? '12px' : '0',
                                marginRight: msg.sender === 'user' ? '12px' : '0',
                                wordBreak: 'break-word',
                                lineHeight: '1.5',
                                fontSize: '1rem'
                            }}>
                                <span style={{ fontWeight: 'bold' }}>
                                    {msg.sender === 'user' ? 'أنت' : 'شُريان'}
                                </span>: {msg.text}
                            </span>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />

                    {isLoading && (
                        <div style={{ display: 'flex', margin: '18px 0' }}>
                            <span style={{ backgroundColor: BG_LIGHT, padding: '10px 15px', borderRadius: '22px', marginLeft: '12px', color: TEXT_DARK, boxShadow: '0 2px 6px rgba(0,0,0,0.1)', border: `1px solid ${BORDER_LIGHT}` }}>... شُريان يكتب</span>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', padding: '18px 25px', backgroundColor: BG_LIGHT, borderTop: `1px solid ${BORDER_LIGHT}` }}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => { if (e.key === 'Enter') sendMessage(); }}
                        disabled={isLoading}
                        style={{
                            flexGrow: 1,
                            padding: '12px 18px',
                            borderRadius: '25px',
                            border: `1px solid ${BORDER_LIGHT}`,
                            fontSize: '1rem',
                            backgroundColor: BG_LIGHT,
                            color: TEXT_DARK,
                            outline: 'none',
                            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)'
                        }}
                        placeholder="اكتب استفسارك الطبي لـ شُريان..."
                    />
                    <button
                        onClick={sendMessage}
                        disabled={isLoading || !input.trim()}
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                        style={{
                            padding: '12px 25px',
                            marginLeft: '12px',
                            borderRadius: '25px',
                            backgroundColor: isHovering && !isLoading ? TURQUOISE_HOVER : TURQUOISE_PRIMARY,
                            color: TEXT_DARK,
                            border: 'none',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            transition: 'background-color 0.2s, transform 0.1s',
                            opacity: (isLoading || !input.trim()) ? 0.6 : 1,
                            transform: isHovering && !isLoading ? 'translateY(-1px)' : 'translateY(0)'
                        }}>
                        {isLoading ? 'جاري الإرسال...' : 'إرسال'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default App;
