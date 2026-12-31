document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('languageToggle');
  if (!button) return;

  const vi = {
    nav: ['Giới thiệu', 'Kinh nghiệm', 'Dự án', 'Kỹ năng', 'Chứng chỉ', 'Liên hệ'],
    headings: ['Về tôi', 'Kinh nghiệm làm việc', 'Kỹ năng chuyên môn', 'Dự án tiêu biểu', 'Chứng chỉ & Thành tựu', 'Kết nối với tôi'],
    projectButton: 'Xem dự án',
    resume: 'Xem CV',
    about: '<p>Mình là <strong>Full-Stack Developer</strong>, tốt nghiệp kỹ sư Công nghệ thông tin tại HUTECH, chuyên ngành Kỹ thuật phần mềm.</p>',
    experienceBullets: [
      'Phát triển và bảo trì các chức năng của ứng dụng web nội bộ bằng ASP.NET Core và Node.js, tuân theo kiến trúc hệ thống và quy ước hiện có của dự án.',
      'Triển khai chức năng backend, nghiệp vụ và các RESTful API endpoint để hỗ trợ quy trình ứng dụng và tích hợp frontend.',
      'Phát triển các thành phần giao diện bằng React và tích hợp với API backend.',
      'Làm việc với cơ sở dữ liệu SQL, bao gồm PostgreSQL, thực hiện thao tác CRUD, quản lý dữ liệu ứng dụng và hỗ trợ tích hợp dữ liệu giữa các phân hệ.',
      'Tích hợp, kiểm tra API, điều tra hành vi bất thường và xử lý sự cố ở các lớp của ứng dụng.',
      'Sử dụng Git và GitHub cho quy trình phát triển theo nhánh, cộng tác mã nguồn và pull request.',
      'Tham gia quy trình CI/CD với GitHub Actions; kiểm tra kết quả build, test tự động, phân tích lỗi pipeline và bảo đảm thay đổi đáp ứng các bước kiểm tra chất lượng của repository.',
      'Chạy các bài kiểm thử liên quan, xem xét phản hồi triển khai và hoàn thiện thay đổi để cải thiện độ tin cậy, khả năng bảo trì.',
      'Rà soát yêu cầu nghiệp vụ và đối chiếu chức năng ứng dụng với quy trình, tiêu chí nghiệm thu đã xác định.',
      'Kiểm thử chức năng, luồng người dùng và quy tắc nghiệp vụ để xác minh ứng dụng hoạt động đúng kỳ vọng.',
      'Phát hiện, ghi nhận lỗi, vấn đề logic, trường hợp biên và điểm không nhất quán giữa hệ thống với tài liệu yêu cầu.',
      'Trao đổi phát hiện với nhóm phát triển, hỗ trợ làm rõ vấn đề và kiểm thử lại sau khi sửa lỗi.',
      'Góp phần cải thiện chất lượng sản phẩm bằng cách kiểm tra hành vi chức năng và tính nhất quán của tài liệu.'
    ],
    skillGroups: ['Ngôn ngữ lập trình', 'Backend', 'Frontend', 'Ứng dụng di động', 'Cơ sở dữ liệu', 'Công cụ phát triển', 'Thiết kế và kiểm thử', 'Kỹ năng làm việc'],
    certButton: 'Xem chứng chỉ',
    contactLead: 'Bạn muốn trao đổi về một dự án hoặc cơ hội làm việc? Hãy kể cho mình về kế hoạch của bạn.',
    footer: ['© 2026 TRAN BAO DUY. Bảo lưu mọi quyền.', 'Thiết kế & phát triển bởi Tran Bao Duy']
  };

  const nav = [...document.querySelectorAll('.navbar-nav .nav-link')];
  const headings = ['#about h2', '#experience h2', '#skills h2', '#projects h2', '#certificates h2', '#contact h2'];
  const originalState = {
    nav: nav.map(x => x.textContent),
    headings: headings.map(s => document.querySelector(s)?.innerHTML || ''),
    about: document.querySelector('#about .about-copy')?.innerHTML || ''
  };
  const jobs = [...document.querySelectorAll('.experience-card')].map(card => ({
    summary: card.querySelector('.job-summary').textContent,
    period: card.querySelector('.experience-period').textContent,
    card
  }));
  const originalExpBullets = [...document.querySelectorAll('.experience-card li')].map(x => x.textContent);
  const skillHeadings = [...document.querySelectorAll('#skills h3')];
  const originalSkillHeadings = skillHeadings.map(x => x.textContent);
  const projectCards = [...document.querySelectorAll('#projects article')];
  const originalProjects = projectCards.map(card => ({
    description: card.querySelector('.project-description').textContent,
    result: card.querySelector('.project-result').textContent
  }));
  const projects = [
    {
      challenge: ['How can travelers explore a destination before booking a tour?', 'Làm sao để khách trải nghiệm điểm đến trước khi đặt tour?'],
      en: 'Explore destinations in 3D, compare tours and book a trip.',
      vi: 'Khám phá điểm đến trong không gian 3D, tìm tour và đặt chuyến đi.',
      description: 'Mình xây dựng website du lịch bằng Spring Boot và Three.js, tích hợp tìm kiếm, đặt tour, đánh giá và tham quan ảo.',
      result: 'Khách có thể tham quan điểm đến trong không gian 3D trước khi quyết định đặt tour.'
    },
    {
      challenge: ['How can travelers narrow down tour options and get help during booking?', 'Làm sao để khách chọn tour phù hợp và được hỗ trợ khi đặt chỗ?'],
      en: 'Find tours with personalized suggestions and built-in chat support.',
      vi: 'Tìm tour theo gợi ý cá nhân và trò chuyện với bộ phận hỗ trợ.',
      description: 'Mình phát triển hệ thống tìm kiếm, đặt và đánh giá tour với ASP.NET Core, SQL Server và tính năng trò chuyện hỗ trợ khách hàng.',
      result: 'Hệ thống gợi ý các tour phù hợp để khách dễ lựa chọn và quản lý đặt chỗ.'
    },
    {
      challenge: ['Teachers need to manage grades by class while students need their own results and exam schedules.', 'Giáo viên cần quản lý điểm theo lớp, còn học sinh cần tra kết quả và lịch thi cá nhân.'],
      en: 'Check grades, view exam schedules and chat with teachers in a Flutter app.',
      vi: 'Xem điểm, tra lịch thi và nhắn tin với giáo viên trên ứng dụng Flutter.',
      description: 'Ứng dụng Flutter có giao diện riêng cho học sinh, giáo viên và quản trị viên. Giáo viên nhập điểm theo lớp và môn học. Học sinh xem kết quả và lịch thi. Quản trị viên quản lý lớp học và thời khóa biểu.',
      result: 'Học sinh có thể xem điểm và nhắn tin hỏi giáo viên ngay trong ứng dụng. Cloud Firestore cập nhật tin nhắn theo thời gian thực.'
    },
    {
      challenge: ['Viewers need to find films again, while administrators need to maintain the catalog.', 'Người xem cần tìm lại phim đã xem, còn quản trị viên cần cập nhật kho phim.'],
      en: 'Browse movies by genre, watch trailers and revisit viewing history.',
      vi: 'Tìm phim theo thể loại, xem trailer và tra cứu lịch sử xem.',
      description: 'Mình xây dựng tính năng đăng nhập, tìm kiếm, xem phim trực tuyến và lưu lịch sử xem. Trang quản trị cho phép quản lý phim, thể loại và tài khoản.',
      result: 'Người xem có thể tìm lại phim đã xem. Quản trị viên cập nhật nội dung trong cùng một hệ thống.'
    },
    {
      challenge: ['How can a bookstore track inventory alongside invoices and sales?', 'Làm sao để theo dõi tồn kho cùng với hóa đơn và doanh thu?'],
      en: 'Manage stock, customers, invoices and sales reports in one desktop app.',
      vi: 'Quản lý tồn kho, khách hàng, hóa đơn và báo cáo bán hàng trên máy tính.',
      description: 'Mình xây dựng ứng dụng Windows Forms để quản lý danh mục sản phẩm, khách hàng, hóa đơn, tồn kho và doanh thu.',
      result: 'Tự động hóa việc theo dõi kho giúp giảm thao tác thủ công khi bán hàng.'
    },
    {
      challenge: ['How can buyers compare asking prices for properties that meet their criteria?', 'Làm sao để người mua đối chiếu giá của các bất động sản phù hợp?'],
      en: 'Filter listings by location, price and size, then explore price estimates.',
      vi: 'Lọc tin theo vị trí, giá, diện tích và xem giá dự đoán.',
      description: 'Mình phát triển tính năng đăng tin, tìm kiếm theo nhiều tiêu chí, dự đoán giá và gợi ý bất động sản theo nhu cầu.',
      result: 'Người dùng có thể đối chiếu giá dự đoán với các tin phù hợp.'
    },
    {
      challenge: ['Travelers need booking updates and access to support on their phones.', 'Khách cần theo dõi đơn đặt tour và trao đổi với bộ phận hỗ trợ trên điện thoại.'],
      en: 'Book and pay for tours, track reservations and chat with support.',
      vi: 'Đặt tour, thanh toán, theo dõi chuyến đi và nhắn tin với bộ phận hỗ trợ.',
      description: 'Mình xây dựng ứng dụng Flutter cho phép khách quản lý hồ sơ, đặt tour, thanh toán và đánh giá. WebSocket hỗ trợ nhắn tin hai chiều.',
      result: 'Dữ liệu đặt tour đồng bộ với website và phản hồi được cập nhật theo thời gian thực.'
    },
    {
      challenge: ['How can visitors explore landmarks in An Giang remotely?', 'Làm sao để khách tham quan các địa danh ở An Giang từ xa?'],
      en: 'Visit landmarks in An Giang through virtual tours and 360° views.',
      vi: 'Tham quan các địa danh An Giang qua không gian 3D và ảnh 360°.',
      description: 'Mình phát triển trải nghiệm tham quan ảo với góc nhìn 360° tại các điểm du lịch tiêu biểu của An Giang.',
      result: 'Khách có thể tìm hiểu các địa danh địa phương trước chuyến đi.'
    }
  ];
  const footerPs = [...document.querySelectorAll('footer p')];
  const originalFooter = footerPs.map(x => x.innerHTML);
  let language = localStorage.getItem('portfolio-language') || 'en';

  function applyLanguage(lang) {
    const isVi = lang === 'vi';
    nav.forEach((x, i) => x.textContent = isVi ? vi.nav[i] : originalState.nav[i]);
    headings.forEach((s, i) => { const el = document.querySelector(s); if (el) el.innerHTML = isVi ? vi.headings[i] : originalState.headings[i]; });
    document.querySelector('#about .about-copy').innerHTML = isVi ? vi.about : originalState.about;
    document.querySelector('.degree-badge span').textContent = isVi ? 'HUTECH · Tốt nghiệp loại Giỏi' : 'HUTECH · Degree Classification: Very Good';
    document.querySelector('.btn-contact').textContent = isVi ? vi.projectButton : 'View projects';
    document.querySelector('.hero-location span').textContent = isVi ? 'TP. Hồ Chí Minh, Việt Nam' : 'Ho Chi Minh City, Vietnam';
    document.querySelector('.btn-download').textContent = isVi ? vi.resume : 'View CV';
    document.querySelectorAll('.experience-card li').forEach((x,i) => x.textContent = isVi ? (vi.experienceBullets[i] || originalExpBullets[i]) : originalExpBullets[i]);
    const jobDescriptions = [
      'Mình phát triển ứng dụng nội bộ tại UEF, từ giao diện React đến REST API và cơ sở dữ liệu SQL.',
      'Mình phân tích yêu cầu, kiểm thử quy trình sử dụng và phối hợp với lập trình viên để xác nhận lỗi đã được sửa.'
    ];
    jobs.forEach(({card, summary, period}, i) => {
      card.querySelector('.job-summary').textContent = isVi ? jobDescriptions[i] : summary;
      card.querySelector('.experience-period').textContent = isVi ? ['2026 – Hiện tại', 'Thực tập'][i] : period;
      card.querySelector('summary').textContent = isVi ? 'Chi tiết công việc' : 'View responsibilities';
    });
    const labels = isVi ? ['Dự án', 'Kỹ năng', 'Chứng chỉ'] : ['Projects', 'Skills', 'Credentials'];
    const counts = [projectCards.length, document.querySelectorAll('.skill-card').length, document.querySelectorAll('#certificates .card').length];
    document.querySelectorAll('.about-links a').forEach((link, i) => {
      link.querySelector('strong').textContent = String(counts[i]).padStart(2, '0');
      link.querySelector('span').textContent = labels[i];
    });
    skillHeadings.forEach((heading, index) => {
      const english = originalSkillHeadings[index];
      const icon = english.split(' ')[0];
      heading.textContent = isVi ? icon + ' ' + vi.skillGroups[index] : english;
    });
    projectCards.forEach((card, index) => {
      const copy = isVi ? projects[index] : originalProjects[index];
      card.querySelector('.project-description').textContent = copy.description;
      card.querySelector('.project-result').textContent = copy.result;
      card.dataset.challenge = projects[index].challenge[isVi ? 1 : 0];
      card.dataset.summary = projects[index][isVi ? 'vi' : 'en'];
      const summary = card.querySelector('.project-summary');
      if (summary) summary.textContent = card.dataset.summary;
      const open = card.querySelector('.view-project');
      if (open) open.textContent = isVi ? 'Xem dự án' : 'Case study';
    });
    document.querySelector('.dialog-close').setAttribute('aria-label', isVi ? 'Đóng' : 'Close');
    document.querySelector('.project-prev').setAttribute('aria-label', isVi ? 'Dự án trước' : 'Previous project');
    document.querySelector('.project-next').setAttribute('aria-label', isVi ? 'Dự án tiếp theo' : 'Next project');
    document.querySelectorAll('#certificates .btn').forEach(x => x.textContent = isVi ? vi.certButton : 'View Credential');
    document.querySelector('.contact-lead').textContent = isVi ? vi.contactLead : "Have a project or a role in mind? Tell me what you're building.";
    document.querySelector('.contact-action').textContent = isVi ? 'Gửi email' : 'Email me';
    document.querySelector('.contact-city').textContent = document.querySelector('.hero-location span').textContent;
    footerPs.forEach((x,i) => x.innerHTML = isVi ? vi.footer[i] : originalFooter[i]);
    button.textContent = isVi ? 'EN' : 'VI';
    button.setAttribute('aria-label', isVi ? 'EN – Switch to English' : 'VI – Chuyển sang tiếng Việt');
    const count = document.querySelectorAll('.more-projects article').length;
    document.querySelector('.projects-expand-label').textContent = isVi ? `Xem thêm ${count} dự án` : `Show ${count} more projects`;
    document.querySelector('.projects-collapse-label').textContent = isVi ? 'Thu gọn dự án' : 'Show fewer projects';
    document.querySelector('#scrollTop').setAttribute('aria-label', isVi ? 'Về đầu trang' : 'Back to top');
    document.documentElement.lang = isVi ? 'vi' : 'en';
    document.dispatchEvent(new Event('portfolio-language'));
    language = lang;
    localStorage.setItem('portfolio-language', lang);
  }

  button.addEventListener('click', () => applyLanguage(language === 'en' ? 'vi' : 'en'));
  applyLanguage(language);
});
