$(document).ready(function () {
    const htmlEl = $('html');
    const savedTheme = localStorage.getItem('portfolioTheme') || 'light';

    // 1. شبكة جسيمات خفيفة في الخلفية
    const canvas = document.getElementById('constellationCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    let particles = [];

    function resizeCanvas() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const count = Math.min(40, Math.max(18, Math.floor((canvas.width * canvas.height) / 42000)));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            r: Math.random() * 2 + 1.2
        }));
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    (function animateBackground() {
        if (ctx && canvas) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const isDark = htmlEl.attr('data-bs-theme') === 'dark';
            const dotColor = isDark ? 'rgba(56, 189, 248, 0.38)' : 'rgba(13, 110, 253, 0.25)';
            const lineColor = isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(13, 110, 253, 0.09)';

            particles.forEach((p, idx) => {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = dotColor;
                ctx.fill();

                for (let j = idx + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const d = Math.hypot(p.x - q.x, p.y - q.y);
                    if (d < 120) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = lineColor;
                        ctx.lineWidth = 1 - d / 120;
                        ctx.stroke();
                    }
                }
            });
        }
        requestAnimationFrame(animateBackground);
    })();

    // 2. الوضع الليلي والنهاري
    function applyTheme(theme) {
        htmlEl.attr('data-bs-theme', theme);
        $('#themeIcon').toggleClass('bi-moon-stars-fill', theme === 'light').toggleClass('bi-sun-fill', theme === 'dark');
        $('#themeText').text(theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');
    }
    applyTheme(savedTheme);

    $('#themeToggle').on('click', function () {
        const nextTheme = htmlEl.attr('data-bs-theme') === 'light' ? 'dark' : 'light';
        applyTheme(nextTheme);
        localStorage.setItem('portfolioTheme', nextTheme);
    });

    // 3. همبرغر منيو ثابت
    const navbarCollapseEl = document.getElementById('navbarNav');
    const togglerBtn = $('.navbar-toggler');
    if (navbarCollapseEl) {
        navbarCollapseEl.addEventListener('show.bs.collapse', () => togglerBtn.addClass('is-menu-open'));
        navbarCollapseEl.addEventListener('hide.bs.collapse', () => togglerBtn.removeClass('is-menu-open'));
    }

    // 4. قلب دائرة الصورة الشخصية
    function toggleAvatar() { $('#flipAvatar').toggleClass('is-flipped'); }
    $('#flipAvatar, #flipAvatarBtn').on('click', toggleAvatar);
    $('#flipAvatar').on('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleAvatar(); }
    });

    // 5. لمس شفاف + 3D Tilt + مغناطيس للأزرار
    $(document).on('pointerdown', '.touchable-box', function () {
        $(this).addClass('is-touched-tint');
    });
    $(document).on('pointerup pointercancel pointerleave', '.touchable-box', function () {
        $(this).removeClass('is-touched-tint');
    });

    $(document).on('mousemove', '.tilt-card', function (e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotY = ((x / rect.width) - 0.5) * 7;
        const rotX = (0.5 - (y / rect.height)) * 7;
        this.style.setProperty('--gx', `${x}px`);
        this.style.setProperty('--gy', `${y}px`);
        this.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    });
    $(document).on('mouseleave', '.tilt-card', function () {
        this.style.transform = '';
    });

    $(document).on('mousemove', '.magnetic-btn', function (e) {
        const rect = this.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
        this.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    $(document).on('mouseleave', '.magnetic-btn', function () {
        this.style.transform = '';
    });

    // 6. اسم متحرك بالكتابة التلقائية
    const fullNameText = 'عبداللطيف أحمد سالم باشول';
    let nameIdx = 0;
    let deletingName = false;
    (function animateName() {
        $('#typedName').text(fullNameText.substring(0, deletingName ? --nameIdx : ++nameIdx));
        let delay = deletingName ? 55 : 95;
        if (!deletingName && nameIdx === fullNameText.length) {
            deletingName = true;
            delay = 1800;
        } else if (deletingName && nameIdx === 0) {
            deletingName = false;
            delay = 350;
        }
        setTimeout(animateName, delay);
    })();

    // 7. بيانات المقررات والمهارات
    const courses = {
        dl: { name: 'Deep Learning', theme: 'course-theme-dl', icon: 'bi-bounding-box-circles', badge: 'واجهة Deep Learning', summary: 'في Deep Learning تعلمت بناء وتدريب الشبكات العصبية والشبكات العصبية الالتفافية CNN لتطبيقات الرؤية الحاسوبية وتصنيف البيانات وتقييم النتائج.', points: ['فهم الشبكات العصبية والشبكات العصبية الالتفافية CNN.', 'تجهيز البيانات والصور وتدريب النماذج عبر Python.', 'متابعة الأداء وتقييم دقة النموذج.'] },
        ml: { name: 'Machine Learning', theme: 'course-theme-ml', icon: 'bi-graph-up-arrow', badge: 'واجهة Machine Learning', summary: 'في Machine Learning تعلمت تجهيز البيانات وتدريب النماذج عبر لغة Python ومقارنة الخوارزميات لبناء حلول ذكية للتصنيف والتنبؤ.', points: ['تنظيف البيانات وهندسة الخصائص.', 'بناء نماذج التصنيف والتنبؤ عبر Python.', 'اختبار النتائج والتحقق من صحة النموذج.'] },
        matlab: { name: 'MATLAB', theme: 'course-theme-matlab', icon: 'bi-calculator', badge: 'واجهة MATLAB', summary: 'في MATLAB تعلمت معالجة الصور الرقمية عبر MATLAB والعمل مع المصفوفات والعمليات الحسابية والرسوم البيانية وتحسين الصور.', points: ['معالجة الصور الرقمية وتطبيق المرشحات في MATLAB.', 'العمليات على المصفوفات والتمثيل البياني.', 'تحليل النتائج وتحسين وضوح الصور.'] },
        db: { name: 'Databases', theme: 'course-theme-db', icon: 'bi-server', badge: 'واجهة Databases', summary: 'في Databases تعلمت تصميم نظم قواعد البيانات وبناء الجداول والعلاقات وتنظيم البيانات وكتابة الاستعلامات لحفظ البيانات واسترجاعها.', points: ['تصميم الجداول وتحديد العلاقات والمفاتيح.', 'تنظيم البيانات ومنع التكرار.', 'كتابة استعلامات SQL للبحث والتحديث.'] },
        algo: { name: 'Algorithms', theme: 'course-theme-algo', icon: 'bi-shuffle', badge: 'واجهة Algorithms', summary: 'في Algorithms تعلمت صياغة الخوارزميات لحل المشكلات البرمجية وتطبيق خوارزميات البحث والترتيب والمسارات ومقارنة الكفاءة.', points: ['تحليل المشكلة وبناء خطوات خوارزمية واضحة.', 'تطبيق خوارزميات البحث والترتيب والمسارات.', 'مقارنة كفاءة التنفيذ وتطوير الحل.'] },
        web: { name: 'HTML, CSS & JavaScript', theme: 'course-theme-web', icon: 'bi-filetype-html', badge: 'واجهة HTML, CSS & JavaScript', summary: 'في HTML, CSS & JavaScript تعلمت تطوير الويب وتطوير واجهات المستخدم المتجاوبة وإضافة الحركة والتفاعل والتحقق من المدخلات.', points: ['بناء الصفحات وتطوير واجهات المستخدم بـ HTML وCSS.', 'تنسيق الواجهات وتجاوبها مع الشاشات.', 'إضافة الحركة والتفاعل والتحقق بـ JavaScript.'] },
        net: { name: 'Computer Networks', theme: 'course-theme-net', icon: 'bi-router', badge: 'واجهة Computer Networks', summary: 'في Computer Networks تعلمت هندسة الشبكات وكيفية انتقال البيانات بين الأجهزة وعناوين IP وتوجيه الحزم وإدارة الاتصال الشبكي.', points: ['فهم نقل البيانات وطبقات الشبكة.', 'التعرف على عناوين IP وتوجيه البيانات.', 'متابعة الاتصال وفهم عمل الشبكات.'] },
        os: { name: 'Operating Systems (OS)', theme: 'course-theme-os', icon: 'bi-motherboard', badge: 'واجهة Operating Systems (OS)', summary: 'في Operating Systems (OS) تعلمت كيف يدير نظام التشغيل العمليات والذاكرة والموارد وجدولة المهام وتنظيم الملفات.', points: ['فهم دورة حياة العمليات وجدولة المعالج.', 'التعرف على إدارة الذاكرة وتنظيم الموارد.', 'فهم بنية نظام الملفات وعمل النظام.'] },
        cmd: { name: 'CMD', theme: 'course-theme-cmd', icon: 'bi-command', badge: 'واجهة CMD', summary: 'في CMD تعلمت التعامل مع سطر الأوامر للتنقل السريع وإدارة الملفات وتشغيل الأوامر وفحص الشبكة والأتمتة.', points: ['التنقل بين المجلدات وإدارة الملفات بالأوامر.', 'فحص الشبكة ومتابعة الاتصال عبر CMD.', 'تشغيل الأوامر والسكربتات مباشرة.'] },
        jupyter: { name: 'Jupyter (Python)', theme: 'course-theme-jupyter', icon: 'bi-filetype-py', badge: 'واجهة Jupyter (Python)', summary: 'في Jupyter بلغة Python تعلمت كتابة وتشغيل الخلايا التفاعلية لتجربة النماذج وتحليل البيانات وعرض النتائج والرسوم خطوة بخطوة.', points: ['تشغيل أكواد Python في خلايا تفاعلية منظمة.', 'تجربة البيانات والنماذج ومراجعة المخرجات فوراً.', 'توثيق الخطوات والرسوم البيانية بوضوح.'] },
        vscode: { name: 'VS Code', theme: 'course-theme-vscode', icon: 'bi-code-slash', badge: 'واجهة VS Code', summary: 'في VS Code تعلمت إدارة ملفات المشاريع وكتابة الأكواد وتنسيقها واستخدام الإضافات وأدوات التطوير لتسريع العمل البرمجي.', points: ['تنظيم ملفات المشاريع والعمل السريع في VS Code.', 'كتابة وتنسيق الأكواد ومتابعة الأخطاء.', 'الاستفادة من الإضافات وأدوات التطوير اليومية.'] },
        github: { name: 'GitHub', theme: 'course-theme-github', icon: 'bi-github', badge: 'واجهة GitHub', summary: 'في GitHub تعلمت رفع المشاريع وإدارة المستودعات وتتبع التعديلات وحفظ نسخ العمل ونشر المشاريع والصفحات.', points: ['إنشاء المستودعات ورفع ملفات المشاريع إلى GitHub.', 'متابعة التعديلات وتحديث النسخ بشكل منظم.', 'مشاركة المشاريع ونشر الصفحات بسهولة.'] }
    };

    const keys = Object.keys(courses);
    const allThemes = keys.map((k) => courses[k].theme).join(' ');
    let activeKey = 'dl';

    function renderCourse(key) {
        const c = courses[key];
        if (!c) return;
        activeKey = key;

        const stage = $('#activeCourseStage');
        stage.addClass('course-switching');

        setTimeout(() => {
            stage.removeClass(allThemes).addClass(c.theme);
            $('#stageCourseIcon').attr('class', `bi ${c.icon}`);
            $('#stageCourseBadge').text(c.badge);
            $('#stageCourseName').text(c.name);
            $('#stageCourseSummary').text(c.summary);
            $('#stageCoursePoints').html(c.points.map((p) => `<li>${p}</li>`).join(''));

            $('.course-tab').each(function () {
                const tKey = $(this).data('course');
                $(this).removeClass(allThemes + ' course-action-btn active').addClass(courses[tKey].theme);
                if (tKey === key) $(this).addClass('course-action-btn active');
            });

            stage.removeClass('course-switching');
        }, 120);
    }
    renderCourse(activeKey);

    $('#courseTabs').on('click', '.course-tab', function () { renderCourse($(this).data('course')); });
    $('#nextCourseBtn').on('click', () => renderCourse(keys[(keys.indexOf(activeKey) + 1) % keys.length]));
    $('#prevCourseBtn').on('click', () => renderCourse(keys[(keys.indexOf(activeKey) - 1 + keys.length) % keys.length]));

    // 8. تنقل ناعم وتفعيل رابط القسم النشط
    let isManualScrolling = false;
    let manualScrollTimer = null;

    function setActiveNavLink(hashSelector) {
        $('.nav-section-link').removeClass('is-active-nav');
        $(`.nav-section-link[href="${hashSelector}"]`).addClass('is-active-nav');
    }

    $('.nav-section-link').on('click', function (e) {
        const href = $(this).attr('href');
        const targetEl = href ? document.querySelector(href) : null;
        if (!targetEl) return;
        e.preventDefault();

        setActiveNavLink(href);
        isManualScrolling = true;
        clearTimeout(manualScrollTimer);

        const navHeight = ($('#mainNavbar').outerHeight() || 64) + 12;
        const y = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        $(targetEl).find('.reveal-item').addClass('revealed');
        const banner = $(targetEl).find('.view-entry-banner');
        banner.addClass('banner-highlight');
        setTimeout(() => banner.removeClass('banner-highlight'), 1100);

        manualScrollTimer = setTimeout(() => { isManualScrolling = false; }, 750);
    });

    // 9. التمرير ومؤشر العودة الدائري
    const sectionIds = ['#about', '#courses', '#schedule', '#contact'];
    const ringBar = document.getElementById('ringBar');
    const ringBtn = $('#scrollTopRing');
    const circumference = 132;

    function onScroll() {
        const top = $(window).scrollTop();
        const total = $(document).height() - $(window).height();
        const ratio = total > 0 ? Math.min(1, Math.max(0, top / total)) : 0;

        $('#scrollProgress').css('width', (ratio * 100) + '%');
        if (ringBar) { ringBar.style.strokeDashoffset = (circumference - ratio * circumference).toFixed(1); }
        ringBtn.toggleClass('visible', top > 260);

        const winH = $(window).height();
        $('.reveal-item').each(function () {
            if (top + winH > $(this).offset().top + 50) $(this).addClass('revealed');
        });

        if (!isManualScrolling) {
            let currentSection = '#about';
            sectionIds.forEach((id) => {
                const sec = $(id);
                if (sec.length && top + 150 >= sec.offset().top) { currentSection = id; }
            });
            setActiveNavLink(currentSection);
        }
    }
    $(window).on('scroll resize', onScroll);
    onScroll();

    ringBtn.on('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // 10. التحقق من النموذج وتجهيز رسالة البريد إلى العنوان المدخل في الحقل
    function checkName() {
        const ok = $('#fullName').val().trim().length >= 3;
        $('#fullName').toggleClass('is-valid', ok).toggleClass('is-invalid', !ok);
        return ok;
    }
    function checkEmail() {
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#emailAddress').val().trim());
        $('#emailAddress').toggleClass('is-valid', ok).toggleClass('is-invalid', !ok);
        return ok;
    }
    function checkSubject() {
        const ok = $('#subject').val() !== '';
        $('#subject').toggleClass('is-valid', ok).toggleClass('is-invalid', !ok);
        return ok;
    }
    function checkMessage() {
        const len = $('#message').val().trim().length;
        $('#charCount').text(len);
        const ok = len >= 15;
        $('#message').toggleClass('is-valid', ok).toggleClass('is-invalid', !ok);
        $('#messageError').text(ok ? '' : `يرجى إدخال 15 حرفاً على الأقل (متبقي ${15 - len} أحرف).`);
        return ok;
    }

    $('#fullName').on('input blur', checkName);
    $('#emailAddress').on('input blur', checkEmail);
    $('#subject').on('change blur', checkSubject);
    $('#message').on('input blur', checkMessage);

    $('#contactForm').on('submit', function (e) {
        e.preventDefault();
        if (!(checkName() && checkEmail() && checkSubject() && checkMessage())) return;

        const btn = $('#submitBtn');
        const statusBox = $('#formStatus');
        const originalHtml = btn.html();

        const targetEmail = $('#emailAddress').val().trim();
        const senderName = $('#fullName').val().trim();
        const subj = $('#subject').val();
        const msg = $('#message').val().trim();

        btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm ms-1"></span> جاري التجهيز...');
        statusBox.addClass('d-none').removeClass('alert-success alert-danger');

        try {
            const body = `المرسل: ${senderName}\nالموضوع: ${subj}\n\n${msg}`;
            const mailtoUrl = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;

            window.location.href = mailtoUrl;

            statusBox
                .removeClass('d-none alert-danger')
                .addClass('alert-success')
                .text(`تم تجهيز الرسالة إلى ${targetEmail}، أكمل الإرسال من تطبيق البريد.`);

            this.reset();
            $('.form-control, .form-select').removeClass('is-valid is-invalid');
            $('#charCount').text('0');
        } catch (err) {
            statusBox
                .removeClass('d-none alert-success')
                .addClass('alert-danger')
                .text('تعذر تجهيز البريد، تحقق من صحة العنوان المدخل.');
        } finally {
            btn.prop('disabled', false).html(originalHtml);
        }
    });
});