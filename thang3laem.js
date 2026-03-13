const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const mainText = document.getElementById('main-text');
const contentBox = document.getElementById('content-box');

let particlesArray = [];
let step = 0;

// Cấu hình kích thước canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Hiệu ứng cuộn để hiện chữ (Scroll Reveal)
const textBoxes = document.querySelectorAll('.text-box');

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.5 // Hiện khi khối hiển thị 50% trong viewport
});

textBoxes.forEach((box) => observer.observe(box));

// Logic Trả lời câu hỏi (Nút Có / Không)
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const successMsg = document.getElementById('success-msg');
const finalQuestionBox = document.getElementById('final-question-box');

let yesSize = 1;
let noTranslateX = 0;
let noTranslateY = 0;

if(btnYes && btnNo) {
    btnNo.addEventListener('click', () => {
        // Nút CÓ to ra mạnh mẽ cực nhanh
        yesSize += 1.2; 
        btnYes.style.transform = `scale(${yesSize})`;
        
        // Nút KHÔNG nhỏ lại ngay và chạy trốn
        noTranslateX += (Math.random() - 0.5) * 150;
        noTranslateY += (Math.random() - 0.5) * 150;
        
        // Thu nhỏ mờ dần rất lẹ
        let currentOpacity = parseFloat(btnNo.style.opacity || 1);
        let currentScale = parseFloat(btnNo.getAttribute('data-scale') || 1) - 0.2;
        if(currentScale < 0.2) currentScale = 0.2; // Không nhỏ đến mức mất tích luôn ở lần đầu
        
        btnNo.setAttribute('data-scale', currentScale);
        btnNo.style.transform = `translate(${noTranslateX}px, ${noTranslateY}px) scale(${currentScale})`;
        btnNo.style.opacity = currentOpacity - 0.2;
        
        // Cập nhật text nút CÓ
        const yesTexts = ["Chắc chưa?", "Hãy chọn Có đi!", "Không cho Không đâu nha", "Bấm vô đây nè <3", "Tuyệt đối phải CÓ!", "Bạn ấn Nhầm rồi, ấn bên Có cơ"];
        btnYes.innerText = yesTexts[Math.floor(Math.random() * yesTexts.length)];
    });

    btnYes.addEventListener('click', () => {
        // Ẩn nguyên cụm nút
        const actionGroup = document.getElementById('action-buttons');
        if(actionGroup) actionGroup.style.display = 'none';
        
        // Hiện câu trả lời
        successMsg.style.display = 'block';
        
        // Hiệu ứng pháo hoa trái tim bay tung tóe (Heart Explosion)
        createHeartExplosion();
    });
}

function createHeartExplosion() {
    // Tạo cực nhiều hạt bay tán loạn khắp màn hình
    for (let i = 0; i < 200; i++) {
        const explosionParticle = new Particle(true);
        particlesArray.push(explosionParticle);
    }
}

// Hiệu ứng hạt (Particles) bay theo hình trái tim quanh chuột
const mouse = { x: canvas.width/2, y: canvas.height/2 };
let isHoveringText = false;
let isTouchDevice = false;

window.addEventListener('mousemove', (e) => {
    if (isTouchDevice) return; // Nếu là điện thoại thì ngưng bám chuột
    mouse.x = e.clientX; 
    mouse.y = e.clientY;
});

// Sự kiện chạm trên màn hình điện thoại
window.addEventListener('touchstart', (e) => {
    if (!isTouchDevice) {
        isTouchDevice = true; // Chuyển sang chế độ Mobile
        // Xóa sạch 250 hạt thừa để điện thoại đỡ giật lag
        particlesArray = particlesArray.filter(p => p.isExplosion);
    }
    
    // Lấy vị trí ngón tay chạm
    const touchX = e.touches[0].clientX;
    const touchY = e.touches[0].clientY;
    
    // Nở ra một vòng tròn đẹp mắt tại nơi chạm
    for (let i = 0; i < 40; i++) {
        const p = new Particle();
        p.isBloom = true; // Phân biệt đây là hạt nở ra từ ngón tay
        p.x = touchX;
        p.y = touchY;
        
        // Cài đặt hướng bay tỏa ra xung quanh thành vòng tròn
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 8 + 2; // Nhanh hay chậm
        p.speedX = Math.cos(angle) * velocity;
        p.speedY = Math.sin(angle) * velocity;
        
        particlesArray.push(p);
    }
});

// Phát hiện khi chuột nằm trên vùng chữ
textBoxes.forEach(box => {
    box.addEventListener('mouseenter', () => isHoveringText = true);
    box.addEventListener('mouseleave', () => isHoveringText = false);
});

// Hàm toán học vẽ trái tim (Tham số t chạy từ 0 đến 2PI)
function getHeartPosition(t, scale) {
    // Phương trình tham số của trái tim
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
    return { x: x * scale, y: y * scale };
}

// Hàm toán học vẽ hình tròn bao quanh
function getCirclePosition(t, radius) {
    return {
        x: Math.cos(t) * radius,
        y: Math.sin(t) * radius
    };
}

class Particle {
    constructor(isExplosion = false) {
        this.isExplosion = isExplosion;
        this.isBloom = false;
        this.size = Math.random() * 4 + 1.5;
        
        const colors = ['#ffb6c1', '#ffc0cb', '#ffe4e1', '#fff0f5', '#ff69b4', '#ea4c89'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        if (isExplosion) {
            // Hạt nổ: Xuất phát từ giữa hoặc từ nút CÓ
            const yesRect = document.getElementById('final-question-box').getBoundingClientRect();
            this.x = yesRect.left + yesRect.width / 2;
            this.y = yesRect.top + yesRect.height / 2;
            
            // Bay tung tóe ra các hướng
            // Random góc và lực từ 5 đến 20
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 15 + 5;
            this.speedX = Math.cos(angle) * velocity;
            this.speedY = Math.sin(angle) * velocity;
            this.gravity = 0.2; // Trọng lực rơi xuống
        } else {
            // Hạt xoay quanh chuột (như cũ) / Khai báo tạm thời, nếu isBloom sẽ ghi đè sau
            this.t = Math.random() * Math.PI * 2;
            this.x = mouse.x + (Math.random() - 0.5) * 50;
            this.y = mouse.y + (Math.random() - 0.5) * 50;
            this.speedT = Math.random() * 0.02 + 0.01;
        }
    }
    
    update() {
        if (this.isExplosion) {
            // Logic Hạt Nổ đám cưới: Bay theo gia tốc và rơi xuống
            this.y += this.speedY;
            this.x += this.speedX;
            this.speedY += this.gravity; // Rơi xuống nhanh dần
            if (this.size > 0.1) this.size -= 0.05;
        } else if (this.isBloom) {
            // Logic Nở hoa khi bấm ngón tay trên điện thoại
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Ma sát để hạt nở chậm dần rồi biến mất
            this.speedX *= 0.92;
            this.speedY *= 0.92;
            if (this.size > 0.1) this.size -= 0.08; 
            
        } else {
            // Lógica cũ dành cho PC dùng chuột
            if (isTouchDevice) return; // Máy đt không tính toán phần này cho nhẹ
            
            this.t += this.speedT;
            if (this.t > Math.PI * 2) this.t = 0;
            
            // Đường kính 4/11 màn hình => Bán kính là 2/11
            const baseRadius = (window.innerWidth * 2) / 11;
            
            let targetPos;
            if (isHoveringText) {
                const heartScale = (baseRadius / 15) + Math.random() * 0.5;
                targetPos = getHeartPosition(this.t, heartScale);
                targetPos.y -= 30; // Vẫn kéo lên một xíu để không che mũi tên chuột
            } else {
                // Background circle:
                const circleRadius = baseRadius + Math.random() * 30;
                targetPos = getCirclePosition(this.t, circleRadius);
            }
            
            const targetX = mouse.x + targetPos.x;
            const targetY = mouse.y + targetPos.y;
            
            const dx = targetX - this.x;
            const dy = targetY - this.y;
            
            const force = isHoveringText ? 0.1 : 0.05;
            
            this.x += dx * force;
            this.y += dy * force;
            
            this.x += (Math.random() - 0.5) * 1.5;
            this.y += (Math.random() - 0.5) * 1.5;
        }
    }
    
    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
    }
}

// 250 hạt xoay quanh chuột (PC) - Điện thoại sẽ dọn dẹp số này ở touchstart
for(let i = 0; i < 250; i++) {
    particlesArray.push(new Particle());
}

function animate() {
    ctx.fillStyle = 'rgba(253, 246, 245, 0.2)'; // Tailwind bg #fdf6f5 fade out
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
        
        // Xóa để khỏi nặng máy nếu hạt thu nhỏ lại quá tẹo
        if ((particlesArray[i].isExplosion || particlesArray[i].isBloom) && particlesArray[i].size <= 0.2) {
            particlesArray.splice(i, 1);
            i--;
        }
    }
    requestAnimationFrame(animate);
}
animate();