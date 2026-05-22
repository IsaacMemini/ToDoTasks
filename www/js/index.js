let tasks = [];
let editingIndex = null;

$(document).ready(function () {

  $('#addBtn').on('click', function () {
    editingIndex = null;
    $('#modalTitle').text('Nouvelle tâche');
    $('#taskTitle').val('');
    $('#taskNotes').val('');
    $('#taskModal').removeClass('hidden');
    $('#taskTitle').focus();
  });

  $('#cancelModal').on('click', function () {
    $('#taskModal').addClass('hidden');
  });

  $('#taskModal').on('click', function (e) {
    if ($(e.target).is('#taskModal')) {
      $('#taskModal').addClass('hidden');
    }
  });

  $('#taskTitle').on('keydown', function (e) {
    if (e.key === 'Enter') $('#saveTask').trigger('click');
  });

  $('#saveTask').on('click', function () {
    const text = $('#taskTitle').val().trim();
    if (!text) { $('#taskTitle').focus(); return; }

    if (editingIndex !== null) {
      tasks[editingIndex].text  = text;
      tasks[editingIndex].notes = $('#taskNotes').val().trim();
    } else {
      tasks.push({ text: text, notes: $('#taskNotes').val().trim(), status: 'todo' });
    }

    $('#taskModal').addClass('hidden');
    renderTasks();
  });

  renderTasks();
});

function renderTasks() {
  $('#todoList').empty();
  $('#doingList').empty();
  $('#doneList').empty();

  tasks.forEach(function (task, index) {
    const template = document.getElementById('taskItemTemplate');
    const clone    = $(template.content.cloneNode(true));

    clone.find('.task-title').text(task.text);
    clone.find('.task-notes').text(task.notes || '');
    clone.find('.status-select').val(task.status);

    const $li = clone.find('li');
    if (task.status === 'done') $li.addClass('done');

    clone.find('.status-select').on('change', function () {
      tasks[index].status = $(this).val();
      renderTasks();
    });

    clone.find('.task-title').css('cursor', 'pointer').on('click', function () {
      editingIndex = index;
      $('#modalTitle').text('Modifier la tâche');
      $('#taskTitle').val(task.text);
      $('#taskNotes').val(task.notes || '');
      $('#taskModal').removeClass('hidden');
      $('#taskTitle').focus();
    });

    let startX = 0;
    let isSwiping = false;

    $li.on('touchstart', function (e) {
      startX = e.originalEvent.touches[0].clientX;
      isSwiping = false;
      $li.find('.task-content').css('transition', 'none');
    });

    $li.on('touchmove', function (e) {
      const currentX = e.originalEvent.touches[0].clientX;
      const deltaX   = currentX - startX;

      // Swipe gauche (deltaX négatif)
      // → on déplace task-content vers la DROITE (valeur positive)
      // → ça révèle le swipe-bg qui est positionné à GAUCHE
      if (deltaX < 0) {
        isSwiping = true;
        const move  = Math.min(Math.abs(deltaX), 80);  // 0 à 80px vers la droite
        const ratio = move / 80;                        // 0 à 1
        $li.find('.task-content').css('transform', `translateX(${move}px)`);
        $li.find('.swipe-bg').css('opacity', ratio);

      // Swipe droite (deltaX positif) → terminé
      } else if (deltaX > 0) {
        isSwiping = true;
        const move = Math.min(deltaX, 80);
        $li.find('.task-content').css('transform', `translateX(-${move}px)`);
        $li.find('.swipe-bg').css('opacity', 0);
      }
    });

    $li.on('touchend', function (e) {
      const deltaX = e.originalEvent.changedTouches[0].clientX - startX;
      $li.find('.task-content').css('transition', 'transform 0.25s ease');

      if (deltaX < -80) {
        // Swipe gauche confirmé → animation puis suppression
        $li.find('.task-content').css('transform', 'translateX(100%)');
        $li.find('.swipe-bg').css('opacity', 1);
        setTimeout(function () {
          tasks.splice(index, 1);
          renderTasks();
        }, 280);

      } else if (deltaX > 80) {
        // Swipe droite confirmé → terminé
        $li.find('.task-content').css('transform', 'translateX(0)');
        tasks[index].status = 'done';
        renderTasks();

      } else {
        // Pas assez de swipe → retour position initiale
        $li.find('.task-content').css('transform', 'translateX(0)');
        $li.find('.swipe-bg').css('opacity', 0);
      }
    });

    if (task.status === 'done')       $('#doneList').append(clone);
    else if (task.status === 'doing') $('#doingList').append(clone);
    else                              $('#todoList').append(clone);
  });
}