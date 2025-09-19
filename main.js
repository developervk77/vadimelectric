        // Year
        document.getElementById('year').textContent = new Date().getFullYear();

        // Smooth scroll
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', e => {
                const id = a.getAttribute('href').slice(1);
                const el = document.getElementById(id);
                if (el) {
                    e.preventDefault();
                    el.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    })
                }
            })
        })

        // Intersection reveal
        const io = new IntersectionObserver((ents) => {
            ents.forEach(ent => {
                if (ent.isIntersecting) {
                    ent.target.classList.add('show');
                } else {
                    ent.target.classList.remove('show');
                }
            })
        }, {
            threshold: .12
        });
        document.querySelectorAll('.reveal').forEach(el => io.observe(el));

        // Parallax
        const shapes = [...document.querySelectorAll('.shape')];
        window.addEventListener('mousemove', e => {
            const x = (e.clientX / window.innerWidth - .5) * 2;
            const y = (e.clientY / window.innerHeight - .5) * 2;
            shapes.forEach((s, i) => {
                const f = (i + 1) * 6;
                s.style.transform = `translate(${ -x*f }px, ${ -y*f }px)`
            })
        })



        function toast(msg, timeout = 3000) {
            const t = document.getElementById('toast');
            if (!t) return;
            t.textContent = msg;
            t.style.display = 'block';
            t.style.opacity = '1';
            setTimeout(() => {
                t.style.opacity = '0';
                setTimeout(() => {
                    t.style.display = 'none';
                }, 400);
            }, timeout);
        }

        // Contact form→ Telegram Bot API
        const form = document.getElementById('contactForm');
        const ok = document.getElementById('okMsg');
        const err = document.getElementById('errMsg');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            ok.style.display = 'none';
            err.style.display = 'none';
            const fd = new FormData(form);
            const name = fd.get('name').toString().trim();
            const phone = fd.get('phone').toString().trim();
            const message = fd.get('message').toString().trim();

            try {
                const resp = await fetch('send.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        phone,
                        message
                    })
                });
                const data = await resp.json();
                if (data && data.ok) {
                    ok.style.display = 'block';
                    form.reset();
                    toast('Заявка отправлена в Telegram');
                } else {
                    throw new Error(data?.error || 'Telegram error');
                }
            } catch (ex) {
                err.style.display = 'block';
                toast('Ошибка отправки — попробуйте позже');
                console.error(ex);
            }
        });

        function escapeHtml(s) {
            return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
        
        // Открытие закрытие модального окна прайса
        document.getElementById('openPdfBtn').onclick = () => {
            document.getElementById('pdfModal').showModal();
        };
        document.getElementById('closePdfBtn').onclick = () => {
            document.getElementById('pdfModal').close();
        };
        document.getElementById('pdfModal').addEventListener('click', function(e) {
            if (e.target === this) this.close();
        });

        const pdfModal = document.getElementById('pdfModal');
        const expandBtn = document.getElementById('expandPdfBtn');
        let expanded = false;
        expandBtn.onclick = function() {
            expanded = !expanded;
            pdfModal.classList.toggle('expanded', expanded);
            expandBtn.textContent = expanded ? '⤡' : '⤢';
            expandBtn.title = expanded ? 'Уменьшить' : 'Увеличить';
        };