const title = document.getElementById('title');
const container = document.getElementById('users-container');
const deleteAllUsersBtn = document.getElementById('delete-all');
const resetAllUsersBtn = document.getElementById('restore-all');

function setLoading(isLoading) {
    deleteAllUsersBtn.disabled = isLoading;
    resetAllUsersBtn.disabled = isLoading;

    const cardButtons = container.querySelectorAll('button');

    cardButtons.forEach(button => {
        button.disabled = isLoading;
    });
}


async function getUsers() {
    await new Promise((resolve) => {
        setTimeout(() => {
            resolve();
        }, 3000);
    });

    const response = await fetch('./users.json');

    if (!response.ok) {
        throw new Error('Ошибка при загрузке данных');
    }

    const users = await response.json();

    localStorage.setItem('totalUsersCount', users.length);

    return users;
}


deleteAllUsersBtn.addEventListener('click', () => {
    const emptyUsers = [];
    localStorage.setItem('users', JSON.stringify(emptyUsers));
    rendererUsers(emptyUsers);
});


resetAllUsersBtn.addEventListener('click', async () => {
    try {
        const usersFromLocalStorage = localStorage.getItem('users');

        const currentUsers = usersFromLocalStorage !== null
            ? JSON.parse(usersFromLocalStorage)
            : [];

        const totalUsersCount = localStorage.getItem('totalUsersCount');

        if (totalUsersCount !== null && currentUsers.length === Number(totalUsersCount)) {
            alert('Все пользователи уже загружены');
            return;
        }

        setLoading(true);

        title.textContent = 'Данные загружаются';
        title.classList.remove('hidden');

        const restoredUsers = await getUsers();

        localStorage.setItem('users', JSON.stringify(restoredUsers));

        rendererUsers(restoredUsers);

        title.classList.add('hidden');

    } catch (error) {
        console.log(error.message);

        title.textContent = 'Ошибка при загрузке данных';
        title.classList.remove('hidden');

    } finally {
        setLoading(false);
    }
});


function rendererUsers(users) {
    container.innerHTML = '';

    users.forEach(user => {
        const userCard = document.createElement('div');

        userCard.innerHTML = `
            <h2>${user.name} ${user.surname}</h2>
            <p>ID: ${user.id}</p>
            <p>Возраст: ${user.age}</p>
            <p>Email: ${user.email}</p>
            <p>Город: ${user.city}</p>

            <button>Удалить пользователя</button>
        `;

        const deleteUserBtn = userCard.querySelector('button');

        deleteUserBtn.addEventListener('click', () => {
            const updatedUsers = deleteUser(users, user.id);

            localStorage.setItem('users', JSON.stringify(updatedUsers));

            rendererUsers(updatedUsers);
        });

        userCard.classList.add('user-card');

        container.appendChild(userCard);
    });
}


function deleteUser(users, id) {
    return users.filter(user => user.id !== id);
}


async function init() {
    try {
        setLoading(true);

        let users;

        const usersFromLocalStorage = localStorage.getItem('users');

        if (usersFromLocalStorage !== null) {
            users = JSON.parse(usersFromLocalStorage);
        } else {
            title.textContent = 'Данные загружаются';
            title.classList.remove('hidden');

            users = await getUsers();

            localStorage.setItem('users', JSON.stringify(users));
        }

        rendererUsers(users);

        title.classList.add('hidden');

    } catch (error) {
        console.log(error.message);

        title.textContent = 'Ошибка при загрузке данных';
        title.classList.remove('hidden');

    } finally {
        setLoading(false);
    }
}

init();