
async function getTask() {

    try {

        let response = await fetch("http://127.0.0.1:8000/pendingtasks");

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        let data = await response.json();

        console.log(data);

    } catch (error) {

        console.log(error.message);

    }
}


async function create_task() {

    try {

        let task = {
            title: "Learn Fetch API",
            description: "Practice POST request",
            is_completed: false,
            priority: "high",
            due_date: null,
            category: "Programming"
        };

        let create_response = await fetch(
            "http://127.0.0.1:8000/create_task",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(task)
            }
        );

        if (!create_response.ok) {
            throw new Error(`HTTP Error: ${create_response.status}`);
        }

        let create_data = await create_response.json();

        console.log(create_data);

    } catch (error) {

        console.log(error.message);

    }
}


getTask();
create_task();


async function updateTask() {

    try {

        let updated_task = {
            title: "Learn JavaScript",
            description: "Practice PUT request",
            is_completed: true,
            priority: "high",
            due_date: null,
            category: "Programming"
        };

        let update_response = await fetch(
            "http://127.0.0.1:8000/tasks/28",
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(updated_task)
            }
        );

        if (!update_response.ok) {
            throw new Error(`HTTP Error: ${update_response.status}`);
        }

        let update_data = await update_response.json();

        console.log(update_data);

    } catch (error) {

        console.log(error.message);

    }

}

updateTask();



async function DeleteTask() {

    try {

        let delete_response = await fetch(
            "http://127.0.0.1:8000/delete_task/12",
            {
                method: "DELETE"
            }
        );

        if (!delete_response.ok) {
            throw new Error(`HTTP Error: ${delete_response.status}`);
        }

        let delete_data = await delete_response.json();

        console.log(delete_data);

    } catch (error) {

        console.log(error.message);

    }

}

DeleteTask();

