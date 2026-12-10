/* =========================
   MỞ THIỆP
========================= */

document.addEventListener("DOMContentLoaded", function () {

    const opening =
        document.getElementById("opening");

    const openButton =
        document.getElementById("openInvitation");

    const music =
        document.getElementById("backgroundMusic");

    const musicButton =
        document.getElementById("musicButton");

    /* ==============================
       MỞ THIỆP
    ============================== */

    openButton.addEventListener("click", function (e) {

        e.preventDefault();
        e.stopPropagation();

        /* Đóng opening */
        opening.classList.add("hidden");

        document.body.style.overflow = "auto";

        /* Bắt đầu hiệu ứng toàn bộ thiệp */
        startWeddingAnimations();

        /* Hiện nút nhạc */
        setTimeout(function () {

            musicButton.classList.add("show");

        }, 500);


        /* Phát nhạc */

        music.play()
            .then(function () {

                musicButton.classList.add("playing");

            })
            .catch(function (error) {

                console.log(
                    "Không thể tự phát nhạc:",
                    error
                );

            });

    });


    /* ==============================
       BẬT / TẮT NHẠC
    ============================== */

    musicButton.addEventListener(
        "click",
        function () {

            if (music.paused) {

                music.play();

                musicButton.classList.add(
                    "playing"
                );

            } else {

                music.pause();

                musicButton.classList.remove(
                    "playing"
                );

            }

        }
    );

});

/* =========================
   TÊN KHÁCH
========================= */

function getGuestName() {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("name");

    if (name) {
        const guestName = document.getElementById("guestName");

        if (guestName) {
            guestName.textContent = name;
        }

        document.title = name + " — Wedding Invitation";
    }
}

getGuestName();


/* =========================
   COUNTDOWN
========================= */

const weddingDate = new Date("January 16, 2027 18:00:00").getTime();

function updateCountdown() {

    const now = new Date().getTime();   

    const distance = weddingDate - now;


    // Khi đã đến ngày cưới
    if (distance <= 0) {

        document.getElementById("days").textContent = "00";
        document.getElementById("hours").textContent = "00";
        document.getElementById("minutes").textContent = "00";
        document.getElementById("seconds").textContent = "00";

        return;
    }


    // Tính thời gian
    const days = Math.floor(
        distance / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (distance / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
        (distance / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
        (distance / 1000) % 60
    );


    // Hiển thị
    document.getElementById("days").textContent =
        String(days).padStart(2, "0");

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");
}


/* Chạy ngay khi mở trang */

updateCountdown();


/* Cập nhật mỗi giây */

setInterval(updateCountdown, 1000);


/* =========================
   MUSIC
========================= */

const music =
    document.getElementById(
        "weddingMusic"
    );

const musicButton =
    document.getElementById(
        "musicButton"
    );

let playing = false;


function playMusic() {

    music.play()
        .then(() => {

            playing = true;

        })
        .catch(() => {

            console.log(
                "Trình duyệt chặn autoplay."
            );

        });

}


function toggleMusic() {

    if (playing) {

        music.pause();

        playing = false;

    } else {

        music.play();

        playing = true;

    }

}



/* =====================================
   GỬI LỜI CHÚC & XÁC NHẬN QUA NETLIFY
===================================== */

const rsvpForm = document.getElementById("rsvpForm");

if (rsvpForm) {

    rsvpForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("guestNameInput").value.trim();
        const message = document.getElementById("guestMessage").value.trim();
        const attendance = document.getElementById("attendance").value;

        if (!name || !message || !attendance) {
            alert("Bạn vui lòng điền đầy đủ thông tin nhé ❤️");
            return;
        }

        // Ghi nhận thời gian gửi
        document.getElementById("submittedAt").value =
            new Date().toLocaleString("vi-VN");

        const formData = new FormData(rsvpForm);

        try {

            const response = await fetch("/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams(formData).toString()
            });

            if (!response.ok) {
                throw new Error("Gửi dữ liệu thất bại");
            }

            // Hiển thị lời chúc trên trang nếu có khu vực danh sách
            const container = document.getElementById("wishListContainer");

            if (container) {

                const wishCard = document.createElement("div");
                wishCard.className = "wish-card";

                const title = document.createElement("h4");
                title.textContent = name;

                const content = document.createElement("p");
                content.textContent = message;

                wishCard.appendChild(title);
                wishCard.appendChild(content);

                container.prepend(wishCard);
            }

            alert("Cảm ơn bạn đã gửi lời chúc và xác nhận tham dự ❤️");

            rsvpForm.reset();

        } catch (error) {

            console.error(error);

            alert("Chưa gửi được xác nhận. Bạn vui lòng thử lại nhé!");

        }

    });

}



/* =========================
   LỜI CHÚC
========================= */

function addWish() {

    const name =
        document.getElementById(
            "wishName"
        ).value.trim();


    const message =
        document.getElementById(
            "wishMessage"
        ).value.trim();


    if (!name || !message) {

        alert(
            "Vui lòng nhập đầy đủ thông tin."
        );

        return;

    }


    const wishes =
        JSON.parse(
            localStorage.getItem(
                "wishes"
            ) || "[]"
        );


    wishes.unshift({

        name: name,

        message: message,

        date:
            new Date()
            .toLocaleString(
                "vi-VN"
            )

    });


    localStorage.setItem(
        "wishes",
        JSON.stringify(wishes)
    );


    document.getElementById(
        "wishName"
    ).value = "";


    document.getElementById(
        "wishMessage"
    ).value = "";


    renderWishes();

}


function renderWishes() {

    const list =
        document.getElementById(
            "wishList"
        );


    const wishes =
        JSON.parse(
            localStorage.getItem(
                "wishes"
            ) || "[]"
        );


    list.innerHTML = "";


    wishes.forEach(
        function(wish) {

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "wish";


            div.innerHTML = `

                <strong>
                    ${wish.name}
                </strong>

                <p>
                    ${wish.message}
                </p>

            `;


            list.appendChild(div);

        }
    );

}


renderWishes();

/* =====================================
   GỬI LỜI CHÚC
===================================== */

function sendWish() {

    const name =
        document.getElementById("guestNameInput").value.trim();

    const message =
        document.getElementById("guestMessage").value.trim();

    const attendance =
        document.getElementById("attendance").value;

    const companion =
        document.getElementById("companion").value;

    const guestOf =
        document.getElementById("guestOf").value;


    // Kiểm tra tên
    if (!name) {

        alert("Bạn vui lòng nhập tên nhé ❤️");

        return;

    }


    // Kiểm tra lời chúc
    if (!message) {

        alert("Bạn hãy để lại một lời chúc cho cô dâu chú rể nhé 💌");

        return;

    }


    // Kiểm tra tham dự
    if (!attendance) {

        alert("Bạn vui lòng xác nhận có tham dự hay không nhé.");

        return;

    }


    // Tạo lời chúc mới
    const wishCard =
        document.createElement("div");

    wishCard.className = "wish-card";


    // Thời gian
    const now = new Date();

    const time =
        now.toLocaleDateString("vi-VN")
        + " "
        + now.toLocaleTimeString(
            "vi-VN",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );


    wishCard.innerHTML = `

        <h4>${escapeHTML(name)}</h4>

        <span class="wish-time">
            ${time}
        </span>

        <p>
            ${escapeHTML(message)}
        </p>

    `;


    // Thêm vào danh sách
    const container =
        document.getElementById("wishListContainer");

    container.prepend(wishCard);


    // Thông báo
    alert(
        "Cảm ơn bạn đã gửi lời chúc và xác nhận tham dự ❤️"
    );


    // Xóa form
    document.getElementById("guestNameInput").value = "";

    document.getElementById("guestMessage").value = "";

    document.getElementById("attendance").value = "";

    document.getElementById("companion").value = "";

    document.getElementById("guestOf").value = "";

}


/* =====================================
   BẢO VỆ HTML
===================================== */

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}
/* =========================
   HIỆU ỨNG TOÀN BỘ THIỆP
========================= */


function startWeddingAnimations() {

    const elements = document.querySelectorAll(
        "#mainContent > section"
    );

    // Các phần tử sẽ xuất hiện lần lượt
    const revealItems = document.querySelectorAll(
        "#mainContent h1, " +
        "#mainContent h2, " +
        "#mainContent h3, " +
        "#mainContent p, " +
        "#mainContent img, " +
        "#mainContent .gallery-item, " +
        "#mainContent .timeline-item, " +
        "#mainContent .countdown-item"
    );

    // Hiệu ứng cho từng dòng chữ và hình ảnh
    revealItems.forEach(item => {
        item.classList.add("item-reveal");
    });

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.1
    });

    revealItems.forEach(item => {
        observer.observe(item);
    });
}
