package task

import (
	"net/http"

	"app/models"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/web"
	"strings"
	"time"
)

func Index(r *web.Request) *web.Response {
	tasks, err := db.Select[models.Task](
		r,
		"SELECT * FROM tasks ORDER BY id",
	)

	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	return inertia.Render("Tasks/Index", inertia.Props{
		"title": "Task Management",
		"tasks": tasks,
	})
}

type StoreRequest struct {
	Title string `json:"title" form:"title"`
}

func Store(r *web.Request) *web.Response {
	var input StoreRequest

	if err := r.BindInto(&input); err != nil {
		return web.Abort(http.StatusBadRequest)
	}

	title := strings.TrimSpace(input.Title)

	if title == "" {
		return web.Abort(http.StatusBadRequest)
	}

	now := time.Now().UTC()

	err := db.Table("tasks").Insert(r, db.Values{
		"title":      title,
		"completed":  false,
		"created_at": now,
		"updated_at": now,
	})

	if err != nil {
		r.Report(err)
		return web.Abort(http.StatusInternalServerError)
	}

	return web.Redirect("/tasks")
}

type UpdateRequest struct {
	Title     string `json:"title" form:"title"`
	Completed bool   `json:"completed" form:"completed"`
}

func Update(r *web.Request) *web.Response {
	id, err := r.PathInt("id")

	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}

	var input UpdateRequest

	if err := r.BindInto(&input); err != nil {
		return web.Abort(http.StatusBadRequest)
	}

	title := strings.TrimSpace(input.Title)

	if title == "" {
		return web.Abort(http.StatusBadRequest)
	}

	affected, err := db.Table("tasks").
		WhereEq("id", id).
		Update(r, db.Values{
			"title":      title,
			"completed":  input.Completed,
			"updated_at": time.Now().UTC(),
		})

	if err != nil {
		r.Report(err)
		return web.Abort(http.StatusInternalServerError)
	}

	if affected == 0 {
		return web.Abort(http.StatusNotFound)
	}

	return web.Redirect("/tasks").
		WithStatus(http.StatusSeeOther)
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("id")

	if err != nil {
		return web.Abort(http.StatusBadRequest)
	}

	affected, err := db.Table("tasks").
		WhereEq("id", id).
		Delete(r)

	if err != nil {
		r.Report(err)
		return web.Abort(http.StatusInternalServerError)
	}

	if affected == 0 {
		return web.Abort(http.StatusNotFound)
	}

	return web.Redirect("/tasks").
		WithStatus(http.StatusSeeOther)
}
