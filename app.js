
// task
let tasks = JSON.parse(localStorage.getItem("myTasks"))||[];

// streak
let currentStreak = parseInt(localStorage.getItem("streak"))||0;
let lastActiveDate = localStorage.getItem("lastDate")||"";

// printing
console.log("currentStreak:",currentStreak,"lastActiveDate:",lastActiveDate);

// temp variable
let editingTaskId =null;
let deletingTaskId=null;

// subtask, attachment
let currentSubtasks=[];
let currentAttachments=[];

// Calendar variables
let calendar = null;
let currentViewDate = new Date();


// getting id
let taskListContainer=document.getElementById("taskList");
let emptyState=document.getElementById("emptyState");

//button
let addTaskBtn=document.getElementById("addTaskBtn");
let notifyBtn=document.getElementById("notifyBtn");
let addSubtaskBtn=document.getElementById("addSubtaskBtn");
let calendarBtn=document.getElementById("calendarBtn");
let prevBtn=document.getElementById("prevBtn");
let nextBtn=document.getElementById("nextBtn");
let todayBtn=document.getElementById("todayBtn");

//modal data
let taskModal=document.getElementById("taskModal");
let deleteModal=document.getElementById("deleteModal");
let detailModal=document.getElementById("detailModal");
let calendarModal=document.getElementById("calendarModal");
let modalTitle=document.getElementById("modalTitle");
let currentMonthEl=document.getElementById("currentMonth");

//form data
let titleInput=document.getElementById("title");
let descriptionInput=document.getElementById("description");
let categoryInput=document.getElementById("category");
let priorityInput=document.getElementById("priority");
let scheduleDateInput=document.getElementById("scheduleDate");
let deadlineInput=document.getElementById("deadline");
let durationHoursInput=document.getElementById("durationHours");
let durationMinutesInput=document.getElementById("durationMinutes");
let statusInput=document.getElementById("status");
let subtaskInput=document.getElementById("subtaskInput");
let subtaskListElement=document.getElementById("subtaskList");
let fileInput=document.getElementById("fileInput");
let attachmentListElement=document.getElementById("attachmentList");
let taskIdInput=document.getElementById("taskId");

// filter operation
let searchInput=document.getElementById("searchInput");
let statusFilter=document.getElementById("statusFilter");
let priorityFilter=document.getElementById("priorityFilter");
let categoryFilter=document.getElementById("categoryFilter");

// status element
let totalTasksElement = document.getElementById("totalTasks");
let completedTasksElement = document.getElementById("completedTasks");
let totalScoreElement = document.getElementById("totalScore");
let streakCountElement = document.getElementById("streakCount");
let progressPercentElement = document.getElementById("progressPercent");
let progressFillElement = document.getElementById("progressFill");


//save 
function saveTasks() {
    localStorage.setItem("myTasks",JSON.stringify(tasks));
}

function saveStreak() {
    
    localStorage.setItem("streak",currentStreak.toString());
    localStorage.setItem("lastDate",lastActiveDate||"");
}



//helping function
function generateId() {
    return Date.now();
}

// date
function formatDate(dateString) {
    if (!dateString) return "";
    let date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month:"short",
        day:"numeric",
        year:"numeric"
    });
}

// date and time
function formatDateTime(dateString) {
    if (!dateString) return "";
    let date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month:"short",
        day:"numeric",
        hour:"numeric",
        minute:"2-digit"
    });
}

// duration
function formatDuration(hours, minutes) {
    if (hours==0 && minutes==0) return "0m";
    if (hours==0) return minutes + "m";
    if (minutes==0) return hours + "h";
    return hours + "h " + minutes + "m";
}

// score points
function getScore(priority) {
    if (priority==="Urgent") return 4;
    if (priority==="High") return 3;
    if (priority==="Medium") return 2;
    return 1;
}

// deadline task completion
function getDeadlineStatus(deadline){
    if(!deadline)return "";
    let now=new Date();
    let deadlineDate=new Date(deadline);

    //logic for deadline
    let hoursUntil=(deadlineDate-now)/(1000*60*60);
    if(hoursUntil<0)return "overdue";
    if(hoursUntil<24)return "soon";
    return "";
}

// task card display
function escapeText(text){
    let div=document.createElement("div");
    div.textContent=text;
    return div.innerHTML;
}



// streak
function checkStreakOnLoad(){
    let today=new Date().toDateString();

    console.log("check streak");
    console.log("lastActiveDate:",lastActiveDate,"today:",today);
    
    console.log("currentStreak:",currentStreak);
    console.log("Streak complete");
}

function updateStreak(){
    let today=new Date().toDateString();
    
    console.log("update streak");
    console.log("lastActiveDate:",lastActiveDate);
    console.log("today:",today);
    console.log("currentStreak before:",currentStreak);
    
    if(lastActiveDate!==today){
        if(lastActiveDate){
            let lastDate=new Date(lastActiveDate);
            let now=new Date();
            let diffTime=now-lastDate;

            //logic
            let diffDays=Math.ceil(diffTime/(1000*60*60*24));
            console.log("DiffDays:",diffDays);
            
            if(diffDays===1){
                
                currentStreak++;
                console.log("current streak",currentStreak);
            }else if(diffDays>1){
                currentStreak=0;
                console.log("Resetting");
            }else{
                currentStreak=0;
            }
        }else{
            currentStreak=1;
            console.log("Task Completion");
        }
    }else{
        if(currentStreak===0){
            currentStreak=1;
            console.log("Same day - fixing to 1");
        }else{
            console.log("Updating streak",currentStreak);
        }
    }
    
    // update last active date
    lastActiveDate=today;
    saveStreak();
    console.log("Streak now:",currentStreak);
    
    // update the display
    if(streakCountElement){
        streakCountElement.textContent=currentStreak;
    }
    
    // renderStats
    renderStats();
}



// CRUD Operation-- create
function createTask(){
    let newTask={
        id:generateId(),
        title:titleInput.value,
        description:descriptionInput.value,
        category:categoryInput.value,
        priority:priorityInput.value,
        scheduleDate:scheduleDateInput.value,
        deadline:deadlineInput.value,
        durationHours:parseInt(durationHoursInput.value)||0,
        durationMinutes:parseInt(durationMinutesInput.value)||0,
        status:statusInput.value,
        subtasks:currentSubtasks,
        attachments:currentAttachments,
        createdAt:new Date().toISOString(),
        score:getScore(priorityInput.value),
        order:tasks.length
    };
    
    tasks.push(newTask);
    saveTasks();
    
    if(newTask.status==="Completed"){
        updateStreak();
    }
    
    renderAllTasks();
    return newTask;
}


// update task
function updateTask(taskId){
    let taskIndex=tasks.findIndex(t=>t.id===taskId);
    if(taskIndex===-1)return null;
    
    let wasCompleted=tasks[taskIndex].status==="Completed"; //creating
    let isNowCompleted=statusInput.value==="Completed"; //updating
    
    tasks[taskIndex]={
        ...tasks[taskIndex],
        title:titleInput.value,
        description:descriptionInput.value,
        category:categoryInput.value,
        priority:priorityInput.value,
        scheduleDate:scheduleDateInput.value,
        deadline:deadlineInput.value,
        durationHours:parseInt(durationHoursInput.value)||0,
        durationMinutes:parseInt(durationMinutesInput.value)||0,
        status:statusInput.value,
        subtasks:currentSubtasks,
        attachments:currentAttachments,
        score:getScore(priorityInput.value),
        completedAt:isNowCompleted?new Date().toISOString():null
    };
    
    saveTasks();
    
    if(!wasCompleted&&isNowCompleted){
        updateStreak();
    }
    
    renderAllTasks();
    return tasks[taskIndex];
}



// delete task
function deleteTask(taskId){
    tasks=tasks.filter(t=>t.id!==taskId);
    saveTasks();
    renderAllTasks();
}



//filter task
function getFilteredTasks(){
    let searchText=searchInput.value.toLowerCase();
    let statusValue=statusFilter.value;
    let priorityValue=priorityFilter.value;
    let categoryValue=categoryFilter.value;
    
    let filtered=tasks.filter(task=>{
        let matchesSearch=!searchText|| 
            task.title.toLowerCase().includes(searchText)||
            task.description.toLowerCase().includes(searchText);
        
        let matchesStatus=statusValue==="all"||task.status===statusValue;
        let matchesPriority=priorityValue==="all"||task.priority===priorityValue;
        let matchesCategory=categoryValue==="all"||task.category===categoryValue;
    
        return matchesSearch&&matchesStatus&&matchesPriority&&matchesCategory;
    });
    
    return filtered.sort((a,b)=>a.order-b.order);
}


// calculate score
function calculateTotalScore(){
    return tasks.reduce((total,task)=>{
        return task.status==="Completed"?total+task.score:total;
    },0);
}

//calculate progress
function calculateProgress(){
    let total=tasks.length;
    let completed=tasks.filter(t=>t.status==="Completed").length;
    let percentage=total>0?Math.round((completed/total)*100):0;
    return{total,completed,percentage};
}


//rendering task
function renderAllTasks() {
    renderTaskList();
    renderStats();
    renderProgress();
}

function renderStats(){
    let progress=calculateProgress();
    
    totalTasksElement.textContent =tasks.length;
    completedTasksElement.textContent =progress.completed;
    totalScoreElement.textContent =calculateTotalScore();
    streakCountElement.textContent= currentStreak;
}

function renderProgress(){
    let progress=calculateProgress();
    progressPercentElement.textContent= progress.percentage+"%";
    progressFillElement.style.width=progress.percentage+"%";
}

function renderTaskList(){
    let filteredTasks=getFilteredTasks();
    
    if(filteredTasks.length ===0){
        taskListContainer.classList.add("hidden");
        emptyState.style.display="flex";
        return;
    }
    emptyState.style.display="none";
    taskListContainer.classList.remove("hidden");
    
    //grid view
    let isGrid=taskListContainer.classList.contains("grid-view");
    //taskListContainer.style.display=isGrid?"grid":"flex";
    //taskListContainer.classList.add("grid-view");
    
    //task card html-- every task
    taskListContainer.innerHTML="";
    filteredTasks.forEach(task=>{
        taskListContainer.innerHTML+=createTaskCardHTML(task);
    });
}
//taskcard
function createTaskCardHTML(task){
    let deadlineStatus=getDeadlineStatus(task.deadline);
    let completedSubtasks=(task.subtasks||[]).filter(s=>s.completed).length;
    let totalSubtasks=(task.subtasks||[]).length;
    
    let completedClass=task.status==="Completed"?"completed":"";
    let priorityClass="priority-"+task.priority.toLowerCase();
    
    return `
        <div class="task-card ${completedClass} ${priorityClass}" draggable="true" data-id="${task.id}">
            <div class="task-card-header">
                <input type="checkbox" class="task-checkbox" ${task.status==="Completed"?"checked":""} 
                    onchange="toggleStatus(${task.id})">
                <h3 class="task-title">${escapeText(task.title)}</h3>
            </div>
            
            ${task.description?`<p class="task-description">${escapeText(task.description)}</p>`:""}
            
            <div class="task-meta">
                ${task.deadline?`
                    <span class="deadline-${deadlineStatus}">
                        <i>🕐</i> ${formatDate(task.deadline)}
                    </span>
                `:""}
                ${(task.durationHours>0||task.durationMinutes>0)?`
                    <span><i>⏱️</i> ${formatDuration(task.durationHours,task.durationMinutes)}</span>
                `:""}
                ${totalSubtasks>0?`
                    <span><i>☑️</i> ${completedSubtasks}/${totalSubtasks}</span>
                `:""}
            </div>
            
            <div class="tags">
                <span class="tag status-${task.status}">${task.status}</span>
                <span class="tag category-${task.category}">${task.category}</span>
                <span class="score-badge">⭐ +${task.score}</span>
            </div>
            
            <div class="task-actions">
                <button class="btn-view" onclick="openDetail(${task.id})">👁️ View</button>
                <button class="btn-edit" onclick="openEdit(${task.id})">✏️ Edit</button>
                <button class="btn-delete" onclick="openDelete(${task.id})">🗑️ Delete</button>
            </div>
        </div>
    `;
}

//render subtask
function renderSubtaskList(){
    subtaskListElement.innerHTML="";
    
    currentSubtasks.forEach((subtask,index)=>{
        let li=document.createElement("li");
        if(subtask.completed)li.className="completed";
        
        li.innerHTML=`
            <input type="checkbox" ${subtask.completed?"checked":""} onchange="toggleSubtask(${index})">
            <span>${escapeText(subtask.title)}</span>
            <button onclick="deleteSubtask(${index})">✕</button>
        `;
        subtaskListElement.appendChild(li);
    });
}

//render attachment files
function renderAttachmentList(){
    attachmentListElement.innerHTML="";
    
    currentAttachments.forEach((file,index)=>{
        let li=document.createElement("li");
        li.innerHTML=`
            <span>📎 ${escapeText(file.name)}</span>
            <button onclick="removeAttachment(${index})">✕</button>
        `;
        attachmentListElement.appendChild(li);
    });
}


//task detail view
function renderTaskDetail(task){
    document.getElementById("detailTitle").textContent=task.title;
    let content=document.getElementById("detailContent");
    
    let completedSubtasks=(task.subtasks||[]).filter(s=>s.completed).length;
    let totalSubtasks=(task.subtasks||[]).length;
    
    content.innerHTML=`
        <div class="detail-row">
            <div class="detail-item">
                <div class="detail-label">Status</div>
                <div class="detail-value"><span class="tag status-${task.status}">${task.status}</span></div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Priority</div>
                <div class="detail-value">${task.priority} (+${task.score})</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Category</div>
                <div class="detail-value"><span class="tag category-${task.category}">${task.category}</span></div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Created</div>
                <div class="detail-value">${formatDate(task.createdAt)}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Deadline</div>
                <div class="detail-value">${task.deadline?formatDateTime(task.deadline):"Not set"}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Duration</div>
                <div class="detail-value">${formatDuration(task.durationHours,task.durationMinutes)}</div>
            </div>
        </div>
        
        ${task.description?`
            <div class="detail-item">
                <div class="detail-label">Description</div>
                <div class="detail-description">${escapeText(task.description)}</div>
            </div>
        `:""}
        
        <div class="detail-actions">
            <button class="btn btn-primary" onclick="openEdit(${task.id});closeDetailModal();">✏️ Edit</button>
            <button class="btn btn-danger" onclick="confirmDelete();closeDetailModal();">🗑️ Delete</button>
        </div>
    `;
}

//modal funtion
function openModal(modal){
    modal.style.display="flex";
}

function closeModalFunction(modal){
    modal.style.display="none";
}

function closeModal(){
    taskModal.style.display="none";
}

function openCreateModal(){
    editingTaskId=null;
    currentSubtasks=[];
    currentAttachments=[];
    statusInput.innerHTML = `
    <option value="Pending">⏳ Pending</option>
    <option value="In Progress">🔄 In Progress</option>
    <option value="Cancelled">❌ Cancelled</option>
`;
    
    modalTitle.textContent="Create New Task";
    titleInput.value="";
    descriptionInput.value="";
    categoryInput.value="Work";
    priorityInput.value="Medium";
    scheduleDateInput.value="";
    deadlineInput.value="";
    durationHoursInput.value="0";
    durationMinutesInput.value="0";
    statusInput.value="Pending";
    
    renderSubtaskList();
    renderAttachmentList();
    
    taskModal.style.display="flex";
}

function openEdit(taskId){
    let task=tasks.find(t=>t.id===taskId);
    if(!task)return;

    statusInput.innerHTML = `
    <option value="Pending">⏳ Pending</option>
    <option value="In Progress">🔄 In Progress</option>
    <option value="Completed">✅ Completed</option>
    <option value="Cancelled">❌ Cancelled</option>
`;
    
    editingTaskId=taskId;
    currentSubtasks=task.subtasks?[...task.subtasks]:[];
    currentAttachments=task.attachments?[...task.attachments]:[];
    
    modalTitle.textContent="Edit Task";
    taskIdInput.value=task.id;
    titleInput.value=task.title;
    descriptionInput.value=task.description||"";
    categoryInput.value=task.category;
    priorityInput.value=task.priority;
    scheduleDateInput.value=task.scheduleDate?task.scheduleDate.slice(0,16):"";
    deadlineInput.value=task.deadline?task.deadline.slice(0,16):"";
    durationHoursInput.value=task.durationHours;
    durationMinutesInput.value=task.durationMinutes;
    statusInput.value=task.status;
    
    renderSubtaskList();
    renderAttachmentList();
    
    taskModal.style.display ="flex";
}

function openDelete(taskId){
    deletingTaskId=taskId;
    deleteModal.style.display=" flex";
}

function closeDeleteModal(){
    deleteModal.style.display="none";
    deletingTaskId=null;
}

function confirmDelete(){
    if(deletingTaskId){
        deleteTask(deletingTaskId);
        closeDeleteModal();
    }
}

function openDetail(taskId){
    let task=tasks.find(t=>t.id ===taskId);
    if(!task)return;
    
    renderTaskDetail(task);
    detailModal.style.display= "flex";
}

function closeDetailModal(){
    detailModal.style.display ="none";
}

//save task
function saveTask(){
    let title=titleInput.value.trim();
    
    if(!title){
        alert("Please enter a task title!");
        return;
    }
    
    if(editingTaskId){
        updateTask(editingTaskId);
    }else{
        createTask();
    }
    
    closeModal();
}

// subtask funtion
function addSubtask(){
    let value=subtaskInput.value.trim();
    if(!value)return;
    
    currentSubtasks.push({title:value,completed:false});
    renderSubtaskList();
    subtaskInput.value="";
}

function deleteSubtask(index){
    currentSubtasks.splice(index,1);
    renderSubtaskList();
}

function toggleSubtask(index){
    currentSubtasks[index].completed=!currentSubtasks[index].completed;
    renderSubtaskList();
}

//attachment functions
function handleFileSelect(files){
    let fileArray=Array.from(files);
    
    fileArray.forEach(file=>{
        let reader=new FileReader();
        reader.onload=function(e){
            currentAttachments.push({
                name:file.name,
                size:file.size,
                type:file.type,
                data:e.target.result
            });
            renderAttachmentList();
        };
        reader.readAsDataURL(file);
    });
}

function removeAttachment(index){
    currentAttachments.splice(index,1);
    renderAttachmentList();
}

//toggle task status
function toggleStatus(taskId){
    let taskIndex=tasks.findIndex(t=>t.id===taskId);
    if(taskIndex===-1)return;
    
    let currentStatus=tasks[taskIndex].status;
    let newStatus=currentStatus==="Completed "?" Pending": "Completed";
    
    tasks[taskIndex].status=newStatus;
    
    if(newStatus=== "Completed"){
        updateStreak();
    }
    
    saveTasks();
    renderAllTasks();
}

//view
function showListView(){
    document.getElementById("listViewBtn").classList.add("active");
    document.getElementById("gridViewBtn").classList.remove("active");
    taskListContainer.classList.remove("grid-view");
    renderTaskList();
}

function showGridView(){
    document.getElementById("gridViewBtn").classList.add("active");
    document.getElementById("listViewBtn").classList.remove("active");
    taskListContainer.classList.add("grid-view");
    renderTaskList();
}


//notification
function askNotification(){
    console.log("notification");
    
    if(!("Notification"in window)){
        console.log("Notification API not supported");
        alert("Your browser does not support notifications!");
        return;
    }
    
    console.log("Notification API supported");
    console.log("Current permission:",Notification.permission);
    
    // enable notification
    if(Notification.permission==="granted"){
        new Notification("Notifications Already Enabled!",{
            body:"You will get task reminders."
        });
        return;
    }
    
   // have to enable on browser
    if(Notification.permission==="denied"){
        alert(`Notifications are blocked! Please enable them manually:
        1. Click the 🔒 lock icon next to the URL
        2. Find Notifications and change to 'Allow'
        Or go to: Chrome Settings → Privacy → Site Settings → Notifications`);
        return;
    }
    
    // request permission
    Notification.requestPermission().then(permission=>{
        console.log("Permission result:",permission);
        if(permission==="granted"){
            notifyBtn.style.display="none";
            new Notification("Notifications Enabled!",{
                body:"You will get task reminders."
            });
            console.log("Notification enabled!");
        }
    });
}



//remainder functions
function checkReminders(){
    console.log("remainders runnding");
    console.log("Notification permission:",Notification.permission);
    console.log("Tasks with deadlines:",tasks.filter(t=>t.deadline&&t.status!=="Completed").length);

    if(Notification.permission!=="granted"){
        console.log("No notification permission");
        return;
    }

    let now=new Date();

    tasks.forEach(task=>{
        if(!task.deadline||task.status==="Completed")return;

        let deadline=new Date(task.deadline);
        let hoursUntil=(deadline-now)/(1000*60*60);

        console.log("Task:",task.title,"Hours until deadline:",hoursUntil.toFixed(1));

        let totalDurationHours=parseInt(task.durationHours||0)+(parseInt(task.durationMinutes||0)/60);

        let reminderHours=24;
        if(task.priority==="Urgent")reminderHours=2;
        else if(task.priority==="High")reminderHours=4;
        else if(task.priority==="Medium")reminderHours=8;
        else if(task.priority==="Low")reminderHours=12;

        if(hoursUntil>0&&hoursUntil<reminderHours&&!task.remindedPriority){
            console.log("Sending priority reminder for:",task.title);
            new Notification("Task Reminder",{
                body:`⏰ "${task.title}" is due in ${Math.round(hoursUntil)} hours! Priority: ${task.priority}`,
                icon:"📋"
            });
            task.remindedPriority=true;
            saveTasks();
        }

        if(totalDurationHours>0){
            let workStartHours=totalDurationHours*0.5;
            let hoursUntilWorkStart=hoursUntil-workStartHours;

            if(hoursUntilWorkStart>0&&hoursUntilWorkStart<workStartHours&&!task.remindedDuration){
                console.log("Sending duration reminder for:",task.title);
                new Notification("Time to Start!",{
                    body:`⏱️ "${task.title}" needs ${totalDurationHours}h to complete. Start now!`,
                    icon:"⏰"
                });
                task.remindedDuration=true;
                saveTasks();
            }
        }

        if(hoursUntil>0&&hoursUntil<24&&!task.reminded1day){
            console.log("Sending 1-day reminder for:",task.title);
            new Notification("Tomorrow Deadline",{
                body:`📅 "${task.title}" is due tomorrow!`,
                icon:"📅"
            });
            task.reminded1day=true;
            saveTasks();
        }
    });
}


//event listeners

function setupEventListeners(){
    addTaskBtn.addEventListener("click",openCreateModal);

    searchInput.addEventListener("input",renderTaskList);
    statusFilter.addEventListener("change",renderTaskList);
    priorityFilter.addEventListener("change",renderTaskList);
    categoryFilter.addEventListener("change",renderTaskList);

    subtaskInput.addEventListener("keypress",function(e){
        if(e.key==="Enter")addSubtask();
    });
    addSubtaskBtn.addEventListener("click",addSubtask);

    fileInput.addEventListener("change",function(e){
        handleFileSelect(e.target.files);
        e.target.value="";
    });

    document.querySelectorAll(".modal-header .close").forEach(btn=>{
        btn.addEventListener("click",function(){
            closeModal();
            closeDeleteModal();
            closeDetailModal();
            closeCalendarModal();
        });
    });

    taskModal.addEventListener("click",function(e){
        if(e.target===taskModal)closeModal();
    });
    deleteModal.addEventListener("click",function(e){
        if(e.target===deleteModal)closeDeleteModal();
    });
    detailModal.addEventListener("click",function(e){
        if(e.target===detailModal)closeDetailModal();
    });
    calendarModal.addEventListener("click",function(e){
        if(e.target===calendarModal)closeCalendarModal();
    });

    document.addEventListener("keydown",function(e){
        if(e.key==="Escape"){
            closeModal();
            closeDeleteModal();
            closeDetailModal();
            closeCalendarModal();
        }
    });

    // Calendar button
    if (calendarBtn) {
        calendarBtn.addEventListener("click", openCalendarModal);
    }
    if (prevBtn){
        prevBtn.addEventListener("click", previousMonth);
    }
    if (nextBtn){
        nextBtn.addEventListener("click", nextMonth);
    }
    if (todayBtn) {
        todayBtn.addEventListener("click", goToToday);
    }

    setInterval(checkReminders,60000);

    taskListContainer.addEventListener("dragstart",handleDragStart);
    taskListContainer.addEventListener("dragover",handleDragOver);
    taskListContainer.addEventListener("drop",handleDrop);
    taskListContainer.addEventListener("dragend",handleDragEnd);
}

// Drag and drop variables
let draggedTaskId=null;
let draggedElement=null;

function handleDragStart(e){
    if(e.target.classList.contains('task-card')){
        draggedTaskId=parseInt(e.target.getAttribute('data-id'));
        draggedElement=e.target;
        e.target.style.opacity='0.5';
        e.dataTransfer.effectAllowed='move';
    }
}

function handleDragOver(e){
    e.preventDefault();
    e.dataTransfer.dropEffect='move';

    let targetCard=e.target.closest('.task-card');
    if(targetCard&&targetCard!==draggedElement){
        // visual indicator
    }
}

function handleDrop(e){
    e.preventDefault();

    let targetCard=e.target.closest('.task-card');
    if(!targetCard||!draggedTaskId)return;

    let targetTaskId=parseInt(targetCard.getAttribute('data-id'));
    if(targetTaskId===draggedTaskId)return;

    let draggedIndex=tasks.findIndex(t=>t.id===draggedTaskId);
    let targetIndex=tasks.findIndex(t=>t.id===targetTaskId);

    if(draggedIndex===-1||targetIndex===-1)return;

    let [removed]=tasks.splice(draggedIndex,1);
    tasks.splice(targetIndex,0,removed);

    tasks.forEach((task,index)=>{
        task.order=index;
    });

    saveTasks();
    renderAllTasks();
}

function handleDragEnd(e){
    if(e.target.classList.contains('task-card')){
        e.target.style.opacity='1';
        draggedTaskId=null;
        draggedElement=null;
    }
}

// ============================================
// Calendar Functions
// ============================================

// Open Calendar Modal
function openCalendarModal() {
    const modal = document.getElementById('calendarModal');
    modal.style.display = 'flex';
    
    if (!calendar) {
        initCalendar();
    } else {
        refreshCalendarEvents();
    }
}

// Close Calendar Modal
function closeCalendarModal() {
    const modal = document.getElementById('calendarModal');
    modal.style.display = 'none';
}

// Initialize FullCalendar
function initCalendar() {
    const calendarEl = document.getElementById('calendar');
    
    // Get tasks as events
    const events = getCalendarEvents();
    
    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        initialDate: currentViewDate,
        headerToolbar: false,
        events: events,
        eventClick: function(info) {
            const taskId = parseInt(info.event.extendedProps.taskId);
            if (taskId) {
                closeCalendarModal();
                openDetail(taskId);
            }
        },
        dayCellDidMount: function(info) {
            info.el.style.cursor = 'pointer';
        },
        dayCellClick: function(info) {
            const dateStr = info.date.toISOString().split('T')[0];
            openCreateModal();
            scheduleDateInput.value = dateStr + 'T00:00';
        },
        datesSet: function(info) {
            currentViewDate = info.start;
            updateMonthDisplay();
        },
        eventDisplay: 'block'
    });
    
    calendar.render();
    updateMonthDisplay();
}

// Get tasks as calendar events
function getCalendarEvents() {
    return tasks
        .filter(task => task.scheduleDate)
        .map(task => {
            const start = new Date(task.scheduleDate);
            const end = new Date(start.getTime() + 
                (parseInt(task.durationHours) * 60 + parseInt(task.durationMinutes)) * 60000);
            
            return {
                id: task.id.toString(),
                title: task.title,
                start: start.toISOString(),
                end: end.toISOString(),
                backgroundColor: getPriorityColor(task.priority),
                borderColor: getPriorityColor(task.priority),
                extendedProps: {
                    taskId: task.id,
                    priority: task.priority,
                    status: task.status
                },
                className: [
                    `priority-${task.priority.toLowerCase()}`,
                    task.status === 'Completed' ? 'status-Completed' : ''
                ].filter(Boolean)
            };
        });
}

// Get priority color
function getPriorityColor(priority) {
    const colors = {
        'Urgent': '#ef4444',
        'High': '#f59e0b',
        'Medium': '#3b82f6',
        'Low': '#22c55e'
    };
    return colors[priority] || '#6b7280';
}

// Update month/year display
function updateMonthDisplay() {
    if (!currentMonthEl) return;
    
    const options = { month: 'long', year: 'numeric' };
    currentMonthEl.textContent = currentViewDate.toLocaleDateString('en-US', options);
}

// Refresh calendar with latest task data
function refreshCalendarEvents() {
    if (calendar) {
        calendar.removeAllEvents();
        calendar.addEventSource(getCalendarEvents());
    }
}

// Navigate to previous month
function previousMonth() {
    if (calendar) {
        calendar.prev();
        currentViewDate = calendar.getDate();
        updateMonthDisplay();
    }
}

// Navigate to next month
function nextMonth() {
    if (calendar) {
        calendar.next();
        currentViewDate = calendar.getDate();
        updateMonthDisplay();
    }
}

// Navigate to today
function goToToday() {
    if (calendar) {
        calendar.today();
        currentViewDate = new Date();
        updateMonthDisplay();
    }
}

//starting app
function startApp(){
    console.log("APP START");
    console.log("streak:",localStorage.getItem("streak"),"lastDate:",localStorage.getItem("lastDate"));
    console.log("Variables - currentStreak:",currentStreak,"lastActiveDate:",lastActiveDate);

    checkStreakOnLoad();
    setupEventListeners();
    renderAllTasks();

    console.log("CurrentStreak:",currentStreak);
    console.log("Task Manager Started!");
}

window.onload=startApp;

window.openDetail=openDetail;
window.openEdit=openEdit;
window.openDelete=openDelete;
window.toggleStatus=toggleStatus;
window.addSubtask=addSubtask;
window.deleteSubtask=deleteSubtask;
window.toggleSubtask=toggleSubtask;
window.removeAttachment=removeAttachment;
window.saveTask=saveTask;
window.closeModal=closeModal;
window.closeDeleteModal=closeDeleteModal;
window.closeDetailModal=closeDetailModal;
window.closeCalendarModal=closeCalendarModal;
window.confirmDelete=confirmDelete;
window.askNotification=askNotification;
window.showListView=showListView;
window.showGridView=showGridView;
window.openCalendarModal=openCalendarModal;