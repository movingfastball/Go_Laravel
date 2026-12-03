import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

type Task = {
    id: number;
    title: string;
    completed: boolean;
    created_at: string;
    updated_at: string;
};

type Props = {
    title: string;
    tasks: Task[];
};

export default function Index({ title, tasks }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const form = useForm({
        title: '',
    });

    const editForm = useForm({
        title: '',
        completed: false,
    });

    // 新規登録
    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        form.post('/tasks', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    // 編集開始
    const startEdit = (task: Task) => {
        setEditingId(task.id);

        editForm.setData({
            title: task.title,
            completed: task.completed,
        });
    };

    // 更新処理
    const updateTask = (id: number) => {
        editForm.put(`/tasks/${id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    };

    // 削除処理
    const deleteTask = (id: number) => {
        if (!window.confirm('このタスクを削除しますか？')) {
            return;
        }

        router.delete(`/tasks/${id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title={title} />

            <div style={{ padding: '40px' }}>
                <h1>{title}</h1>

                <form onSubmit={submit} className="task-form">
                    <input
                        type="text"
                        value={form.data.title}
                        onChange={(e) =>
                            form.setData('title', e.target.value)
                        }
                        placeholder="新しいタスクを入力"
                        maxLength={255}
                        required
                    />

                    <button
                        type="submit"
                        disabled={form.processing}
                    >
                        新規登録
                    </button>
                </form>

                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>タスク名</th>
                            <th>状態</th>
                            <th>操作</th>
                        </tr>
                    </thead>

                    <tbody>
                        {(tasks ?? []).map((task) => (
                            <tr key={task.id}>
                                <td>{task.id}</td>

                                <td>
                                    {editingId === task.id ? (
                                        <input
                                            className="edit-input"
                                            value={editForm.data.title}
                                            maxLength={255}
                                            onChange={(e) =>
                                                editForm.setData(
                                                    'title',
                                                    e.target.value
                                                )
                                            }
                                        />
                                    ) : (
                                        task.title
                                    )}
                                </td>

                                <td>
                                    {editingId === task.id ? (
                                        <label>
                                            <input
                                                type="checkbox"
                                                checked={
                                                    editForm.data.completed
                                                }
                                                onChange={(e) =>
                                                    editForm.setData(
                                                        'completed',
                                                        e.target.checked
                                                    )
                                                }
                                            />
                                            完了
                                        </label>
                                    ) : task.completed ? (
                                        '完了'
                                    ) : (
                                        '未完了'
                                    )}
                                </td>

                                <td>
                                    {editingId === task.id ? (
                                        <>
                                            <button
                                                className="btn-save"
                                                disabled={
                                                    editForm.processing ||
                                                    !editForm.data.title.trim()
                                                }
                                                onClick={() =>
                                                    updateTask(task.id)
                                                }
                                            >
                                                保存
                                            </button>

                                            <button
                                                className="btn-cancel"
                                                onClick={() =>
                                                    setEditingId(null)
                                                }
                                            >
                                                キャンセル
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                className="btn-edit"
                                                onClick={() =>
                                                    startEdit(task)
                                                }
                                            >
                                                編集
                                            </button>

                                            <button
                                                className="btn-delete"
                                                onClick={() =>
                                                    deleteTask(task.id)
                                                }
                                            >
                                                削除
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}