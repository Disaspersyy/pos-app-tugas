// form.js
document.addEventListener('DOMContentLoaded', function() {
    const bukuForm = document.getElementById('buku-form');
    const bukuTbody = document.getElementById('buku-tbody');
    const btnSubmit = document.querySelector('.btn-save');
    
    let dataBuku = []; 
    let bookIdCounter = 1;
    let editId = null; // Variabel buat nandaian kita lagi mode "Edit" atau "Tambah"

    bukuForm.addEventListener('submit', function(event) {
        event.preventDefault(); 

        const judulInput = document.getElementById('judul');
        const penulisInput = document.getElementById('penulis');

        const judulBuku = judulInput.value;
        const namaPenulis = penulisInput.value;

        if (!judulBuku || !namaPenulis) {
            alert('Mohon isi Judul Buku dan Penulis.');
            return;
        }

        if (editId === null) {
            // MODE TAMBAH DATA (CREATE)
            const bukuBaru = {
                id: bookIdCounter++,
                judul: judulBuku,
                penulis: namaPenulis
            };
            dataBuku.push(bukuBaru);
        } else {
            // MODE UBAH DATA (UPDATE)
            const index = dataBuku.findIndex(buku => buku.id === editId);
            if (index !== -1) {
                dataBuku[index].judul = judulBuku;
                dataBuku[index].penulis = namaPenulis;
            }
            // Balikin mode ke awal setelah selesai update
            editId = null;
            btnSubmit.textContent = 'Simpan Data';
            btnSubmit.style.backgroundColor = '#3b82f6'; // Balikin warna tombol ke biru
        }

        // Kosongin input form lagi
        judulInput.value = '';
        penulisInput.value = '';

        // Tampilkan data terbaru
        tampilkanDataBuku();
    });

    // FUNGSI UBAH DATA (Dibuat global supaya bisa dipanggil dari HTML)
    window.ubahBuku = function(id) {
        // Cari data buku berdasarkan ID
        const buku = dataBuku.find(b => b.id === id);
        
        if (buku) {
            // Naikkan data ke form input
            document.getElementById('judul').value = buku.judul;
            document.getElementById('penulis').value = buku.penulis;
            
            // Ubah mode ke edit
            editId = id; 
            btnSubmit.textContent = 'Update Data'; 
            btnSubmit.style.backgroundColor = '#f59e0b'; // Ubah warna tombol jadi oren biar keliatan beda
        }
    };

    // FUNGSI HAPUS DATA
    window.hapusBuku = function(id) {
        if (confirm('Yakin mau hapus buku ini?')) {
            // Filter array untuk membuang ID yang dihapus
            dataBuku = dataBuku.filter(buku => buku.id !== id);
            tampilkanDataBuku();
        }
    };

    function tampilkanDataBuku() {
        // Hapus isi tabel sebelum di-render ulang
        bukuTbody.innerHTML = '';

        // Masukkan data satu per satu ke tabel
        dataBuku.forEach(function(buku) {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${buku.id}</td>
                <td>${buku.judul}</td>
                <td>${buku.penulis}</td>
                <td>
                    <button class="btn-edit" onclick="ubahBuku(${buku.id})">Ubah</button>
                    <button class="btn-delete" onclick="hapusBuku(${buku.id})">Hapus</button>
                </td>
            `;

            bukuTbody.appendChild(tr);
        });
    }
});