const app=document.querySelector('#app');
app.style.pointerEvents='auto';
app.innerHTML='<div style="position:fixed;inset:0;display:grid;place-content:center;background:#183331;color:#f7efd9;font:18px system-ui;text-align:center;padding:24px"><h1>Phố ký ức</h1><p>Đang tải bản đồ Hà Nội… / Loading Hanoi…</p></div>';
import('./main.js').then(()=>{app.style.pointerEvents='';}).catch(error=>{
 console.error(error);
 app.innerHTML='<div style="position:fixed;inset:0;display:grid;place-content:center;background:#183331;color:#f7efd9;font:18px system-ui;text-align:center;padding:24px"><h1>Không tải được game / Could not load game</h1><p>Kiểm tra kết nối và tải lại. Tiến trình đã lưu vẫn được giữ.<br>Check your connection and reload. Your saved progress is safe.</p><button style="padding:14px;font:inherit" id="reload-game">Tải lại / Retry</button></div>';
 document.querySelector('#reload-game').onclick=()=>location.reload();
});
