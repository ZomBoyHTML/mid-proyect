/* ==========================================================
   CATÁLOGO + CARRITO + COTIZACIÓN POR CHAT (simulado)
   Cambia los datos de CONFIG; el resto no hace falta tocarlo.
========================================================== */
(function () {
    var CONFIG = {
        tienda: "Nombre de tu tienda", // nombre que aparece en el chat
        whatsapp: "", // opcional: número con código de país, sin + ni espacios (ej: 56912345678)
        saludo: "Hola, quiero cotizar estos productos:",
        respuesta: "¡Hola! Gracias por escribirnos. Recibimos tu solicitud y te enviaremos la cotización a la brevedad."
    };
    var KEY = "carrito-tienda";

    var q = function (s) { return document.querySelector(s); };
    var items = [].slice.call(document.querySelectorAll(".imagen-port"));
    var cart = [];
    try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    cart = cart.filter(function (c) { return items[c.id]; });

    var esc = function (s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    };
    var nombreDe = function (el, i) {
        var img = el.querySelector("img"), rel = el.querySelector(".relleno");
        return el.dataset.nombre || (img && img.alt) || (rel && rel.textContent.trim()) || "Producto " + (i + 1);
    };
    var total = function () { return cart.reduce(function (s, c) { return s + c.qty; }, 0); };
    var save = function () { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
    var hora = function () { return new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }); };
    var bloquear = function () {
        document.body.style.overflow = q(".modal, .carrito.abierto") ? "hidden" : "";
    };

    /* ---------- Elementos fijos: botón flotante y panel del carrito ---------- */
    document.body.insertAdjacentHTML("beforeend",
        '<button class="carrito-fab" id="fab" aria-label="Abrir carrito">' +
        '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20.5 8H6"/></svg>' +
        '<span class="cuenta" hidden>0</span></button>' +
        '<div class="carrito-fondo" id="fondo"></div>' +
        '<aside class="carrito" id="carrito" aria-label="Carrito"><div class="carrito-cab"><h3>Tu carrito</h3><button id="cerrar-carrito" aria-label="Cerrar">&times;</button></div>' +
        '<div class="carrito-lista" id="lista"></div>' +
        '<div class="carrito-pie"><div class="resumen"><span>Total de unidades</span><b id="total">0</b></div>' +
        '<button class="btn-principal" id="cotizar-carrito">Cotizar</button>' +
        '<button class="btn-sec" id="vaciar">Vaciar carrito</button></div></aside>');

    var fab = q("#fab"), carrito = q("#carrito"), fondo = q("#fondo"), lista = q("#lista");

    function aviso(texto) {
        var a = document.createElement("div");
        a.className = "aviso";
        a.textContent = texto;
        document.body.appendChild(a);
        setTimeout(function () { a.remove(); }, 2200);
    }

    function pintar() {
        var n = total();
        [fab.querySelector(".cuenta"), q("#btn-cotizar .cuenta")].forEach(function (c) {
            if (!c) return;
            c.textContent = n;
            c.hidden = n === 0;
        });
        q("#total").textContent = n;
        q("#cotizar-carrito").disabled = n === 0;
        q("#vaciar").hidden = n === 0;
        lista.innerHTML = cart.length
            ? cart.map(function (c, i) {
                return '<div class="c-item"><div class="mini">' + items[c.id].innerHTML + '</div><div class="c-info"><b>' + esc(c.nombre) +
                    '</b><div class="cantidad chica"><button data-i="' + i + '" data-a="-" aria-label="Menos">−</button><span>' + c.qty +
                    '</span><button data-i="' + i + '" data-a="+" aria-label="Más">+</button></div></div><button class="c-quitar" data-i="' + i +
                    '" data-a="x" aria-label="Quitar">&times;</button></div>';
            }).join("")
            : '<p class="vacio">Tu carrito está vacío.<br>Toca un producto del catálogo para agregarlo.</p>';
        save();
    }

    function abrirCarrito() { carrito.classList.add("abierto"); fondo.classList.add("abierto"); bloquear(); }
    function cerrarCarrito() { carrito.classList.remove("abierto"); fondo.classList.remove("abierto"); bloquear(); }

    fab.addEventListener("click", abrirCarrito);
    fondo.addEventListener("click", cerrarCarrito);
    q("#cerrar-carrito").addEventListener("click", cerrarCarrito);
    q("#vaciar").addEventListener("click", function () { cart = []; pintar(); });
    q("#cotizar-carrito").addEventListener("click", function () { cerrarCarrito(); abrirChat(); });
    lista.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        var i = +b.dataset.i, c = cart[i];
        if (b.dataset.a === "x") cart.splice(i, 1);
        else if (b.dataset.a === "+") c.qty = Math.min(99, c.qty + 1);
        else if (--c.qty < 1) cart.splice(i, 1);
        pintar();
    });

    /* ---------- Ventana de producto: elegir cantidad y agregar ---------- */
    function abrirProducto(i) {
        var el = items[i], nombre = nombreDe(el, i), previo = cart.filter(function (c) { return c.id === i; })[0];
        var m = document.createElement("div");
        m.className = "modal";
        m.innerHTML = '<div class="modal-caja"><button class="modal-cerrar" aria-label="Cerrar">&times;</button>' +
            '<div class="modal-media">' + el.innerHTML + '</div><h3 class="modal-nombre">' + esc(nombre) + '</h3><p></p>' +
            '<div class="cantidad"><button data-a="-" aria-label="Menos">−</button><input type="number" min="1" max="99" value="1" aria-label="Cantidad"><button data-a="+" aria-label="Más">+</button></div>' +
            '<button class="btn-principal" data-a="add">Agregar al carrito</button>' +
            (previo ? '<p class="en-carrito">Ya tienes ' + previo.qty + ' en tu carrito</p>' : "") + "</div>";
        m.querySelector("p").textContent = el.dataset.texto || "";
        var inp = m.querySelector("input");
        var ajustar = function () { inp.value = Math.max(1, Math.min(99, parseInt(inp.value, 10) || 1)); };
        m.addEventListener("click", function (e) {
            if (e.target === m || e.target.closest(".modal-cerrar")) { m.remove(); bloquear(); return; }
            var b = e.target.closest("button");
            if (!b) return;
            if (b.dataset.a === "+") { inp.value = +inp.value + 1; ajustar(); }
            if (b.dataset.a === "-") { inp.value = +inp.value - 1; ajustar(); }
            if (b.dataset.a === "add") {
                ajustar();
                var c = cart.filter(function (x) { return x.id === i; })[0];
                if (c) c.qty = Math.min(99, c.qty + +inp.value);
                else cart.push({ id: i, nombre: nombre, qty: +inp.value });
                pintar();
                m.remove();
                bloquear();
                aviso("Agregado al carrito ✓");
                fab.classList.remove("pop");
                void fab.offsetWidth;
                fab.classList.add("pop");
            }
        });
        inp.addEventListener("change", ajustar);
        document.body.appendChild(m);
        bloquear();
    }
    items.forEach(function (el, i) {
        el.addEventListener("click", function () { abrirProducto(i); });
    });

    /* ---------- Chat de cotización (simulado) ---------- */
    var timers = [];
    function cerrarChat() {
        timers.forEach(clearTimeout);
        timers = [];
        var c = q(".chat-ov");
        if (c) c.remove();
        bloquear();
    }
    function abrirChat() {
        if (!cart.length) {
            aviso("Primero agrega productos del catálogo");
            var cat = q(".portafolio");
            if (cat) cat.scrollIntoView({ behavior: "smooth" });
            return;
        }
        cerrarChat();
        var ov = document.createElement("div");
        ov.className = "modal chat-ov";
        ov.innerHTML = '<div class="chat"><div class="chat-cab"><span class="avatar">' + esc(CONFIG.tienda.charAt(0).toUpperCase()) +
            '</span><div><b>' + esc(CONFIG.tienda) + '</b><small>en línea</small></div><button aria-label="Cerrar" data-x>&times;</button></div>' +
            '<div class="chat-cuerpo"></div><div class="chat-pie" hidden></div></div>';
        var cuerpo = ov.querySelector(".chat-cuerpo"), pie = ov.querySelector(".chat-pie");
        var poner = function (cls, html) {
            var d = document.createElement("div");
            d.className = "msg " + cls;
            d.innerHTML = html + "<small>" + hora() + "</small>";
            cuerpo.appendChild(d);
            cuerpo.scrollTop = cuerpo.scrollHeight;
        };
        var filas = cart.map(function (c) { return '<div class="fila"><span>' + esc(c.nombre) + "</span><b>× " + c.qty + "</b></div>"; }).join("");
        var plano = CONFIG.saludo + "\n" + cart.map(function (c) { return "- " + c.nombre + " × " + c.qty; }).join("\n");
        var paso = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
        paso(400, function () { poner("yo", esc(CONFIG.saludo)); });
        paso(1300, function () {
            poner("yo", '<div class="lista-cot">' + filas + '<div class="total">Total: ' + total() + (total() === 1 ? " unidad" : " unidades") + "</div></div>");
        });
        paso(2200, function () {
            var t = document.createElement("div");
            t.className = "escribiendo";
            t.innerHTML = "<i></i><i></i><i></i>";
            cuerpo.appendChild(t);
            cuerpo.scrollTop = cuerpo.scrollHeight;
        });
        paso(3700, function () {
            var t = ov.querySelector(".escribiendo");
            if (t) t.remove();
            poner("tienda", esc(CONFIG.respuesta));
            pie.hidden = false;
            pie.innerHTML = (CONFIG.whatsapp
                ? '<a class="btn-wsp" target="_blank" rel="noopener" href="https://wa.me/' + CONFIG.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(plano) + '">Enviar por WhatsApp</a>'
                : "") + '<button class="btn-sec" data-x>Seguir comprando</button>';
            cuerpo.scrollTop = cuerpo.scrollHeight;
        });
        ov.addEventListener("click", function (e) {
            if (e.target === ov || e.target.closest("[data-x]")) cerrarChat();
        });
        document.body.appendChild(ov);
        bloquear();
    }

    var bc = q("#btn-cotizar");
    if (bc) bc.addEventListener("click", abrirChat);

    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (q(".chat-ov")) cerrarChat();
        else if (q(".modal")) { q(".modal").remove(); bloquear(); }
        else cerrarCarrito();
    });

    pintar();
})();