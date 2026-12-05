document.getElementById('btn').addEventListener('click', async () => {
    const info = await window.api.getInfo();
    document.getElementById('output').textContent = JSON.stringify(info, null, 2);
});
