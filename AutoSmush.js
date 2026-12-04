/*jslint this:true*/
/*jslint browser:true*/
/*global
    $, window
*/
$(document).ready(function () {
    "use strict";

    // CSRF token for POST requests (standard PW pattern)
    var $postToken = $("input._post_token");
    var csrfName = $postToken.attr("name");
    var csrfValue = $postToken.val();
    var csrfData = {};
    csrfData[csrfName] = csrfValue;

    var pwasBtn = "#optimize_all";
    var pwcancelBtn = "#cancel_all";
    var bulkSettings = $("#ModuleEditForm #Inputfield_bulkoptimize_fieldset")
        .find("input[name=optBulkEngine], input[name='optBulkAction[]'], input[name=optBulkQuality], input[name=optBulkSelector]");
    var dataUrl = $(pwasBtn).data("url");
    var optimizeUrl = $(pwasBtn).data("optimizeurl");
    var resultElement = $("#result");
    var bulkFeedback = $("#autosmush-bulk-feedback");
    var percentElement = $("#percent");
    var progressBar = $("#progressbar");
    var progressBar1 = $("#progressbar1");
    var pwasMsg = {
        start: $(pwasBtn).data("startMsg"),
        complete: $(pwasBtn).data("completeMsg"),
        completeWithErrors: $(pwasBtn).data("completeWithErrorsMsg"),
        incomplete: $(pwasBtn).data("incompleteMsg"),
        failuresOnly: $(pwasBtn).data("failuresOnlyMsg"),
        error: $(pwasBtn).data("errorMsg"),
        confirm: $(pwasBtn).data("confirmMsg"),
        saveFirst: $(pwasBtn).data("saveFirstMsg"),
        missingLocation: $(pwasBtn).data("missingLocationMsg"),
        missingAction: $(pwasBtn).data("missingActionMsg"),
        filelist: $(pwasBtn).data("filelistMsg"),
        filelistnum: $(pwasBtn).data("filelistnumMsg"),
        canceled: $(pwcancelBtn).data("canceledMsg"),
        canceling: $(pwcancelBtn).data("cancelingMsg")
    };
    var canceled = false;
    var batchLoadFailed = false;
    var batch = 0; // current batch number
    var numBatches = 0; // total number of batches
    var images; // array of images in current batch
    var index; // index of current image processed
    var numImages = 0; // total number of processed images
    var numFailedImages = 0; //total number of failed images
    var pageGroups = new Map();

    $(pwasBtn + " span").removeClass();
    $(pwasBtn).button();

    // backup checkbox is active only if optimize originals is checked
    var chkboxOptOrig = $("#Inputfield_optAutomaticAction_optimize_originals");
    var chkboxOptBackup = $("#Inputfield_optAutomaticAction_backup");
    var chkboxOptBackuplabel = chkboxOptBackup.closest("label");

    if (!chkboxOptOrig.is(":checked")) {
        chkboxOptBackuplabel.addClass("optDisabled");
    }

    chkboxOptOrig.on("click", function () {
        var checked = $(this).is(":checked");
        if (checked) {
            chkboxOptBackuplabel.removeClass("optDisabled");
        } else {
            chkboxOptBackuplabel.addClass("optDisabled");
        }
    });

    chkboxOptBackup.on("click", function (e) {
        if (!chkboxOptOrig.is(":checked")) {
            e.preventDefault();
        }
    });

    // disable bulk optimize button if module settings were changed
    bulkSettings.on("change.autosmush input.autosmush", function () {
        if (!$(pwasBtn).length) {
            return false;
        }

        var wrapper = progressBar.parents(".InputfieldContent");
        wrapper.fadeOut(100, function () {
            bulkFeedback.addClass("autosmush-save-first").text(pwasMsg.saveFirst);
            $(pwasBtn).button("disable");
            bulkSettings.off(".autosmush");
        });
        wrapper.fadeIn(100);
    });

    function showReport() {
        var failed = $("<div>").addClass("info").text("Number of failed images: " + numFailedImages);
        if (numFailedImages) {
            $("<button>", {type: "button", "aria-pressed": "false"})
                .addClass("autosmush-failure-filter").text(pwasMsg.failuresOnly).appendTo(failed)
                .on("click", function () {
                    resultElement.toggleClass("autosmush-failures-only");
                    $(this).attr("aria-pressed", String(resultElement.hasClass("autosmush-failures-only")));
                });
        }
        resultElement.append("<hr>",
            $("<div>").addClass("info").text("Page batches: " + numBatches),
            $("<div>").addClass("info").text("Number of images: " + numImages),
            failed)
            .scrollTop(resultElement[0].scrollHeight - resultElement.height());
    }

    function updateProgress(pageIndex, pageFraction) {
        var overallPercent = numBatches > 0 ? Math.floor((pageIndex + pageFraction) * 100 / numBatches) : 0;
        progressBar1.val(Math.round(pageFraction * 100));
        progressBar.val(overallPercent);
        percentElement.find("span").text(overallPercent);
    }

    function finished() {
        if (!canceled) {
            if (batchLoadFailed) {
                percentElement.text(pwasMsg.incomplete);
            } else {
                percentElement.text(numFailedImages ? pwasMsg.completeWithErrors : pwasMsg.complete);
                progressBar.val(100).addClass("done");
                progressBar1.val(100);
            }
        } else {
            percentElement.text(pwasMsg.canceled);
        }
        $(pwcancelBtn).remove();
    }

    $(pwcancelBtn).on("click", function (e) {
        e.preventDefault();
        canceled = true;
        $(pwcancelBtn).button({label: pwasMsg.canceling});
        $(pwcancelBtn).button("option", "disabled", true);
    });

    function addPageGroups(batchImages, pages) {
        var counts = new Map();
        batchImages.forEach(function (image) {
            var pageId = image.slice(0, image.indexOf(","));
            counts.set(pageId, (counts.get(pageId) || 0) + 1);
        });
        counts.forEach(function (count, pageId) {
            var group = pageGroups.get(pageId);
            if (!group) {
                var page = pages[pageId] || {};
                var section = $("<section>").appendTo(resultElement);
                var heading = $("<header>").text(pageId).appendTo(section);
                if (page.title) {
                    heading.append(" ");
                    if (page.editUrl) {
                        $("<a>").attr({href: page.editUrl, target: "_blank", rel: "noopener"}).text(page.title).appendTo(heading);
                    } else {
                        heading.append(document.createTextNode(page.title));
                    }
                }
                group = {
                    section: section,
                    countLabel: $("<span>").addClass("faded").appendTo(heading),
                    count: 0
                };
                pageGroups.set(pageId, group);
            }
            group.count += count;
            group.countLabel.text(pwasMsg.filelistnum + group.count);
        });
    }

    function imageRow(filename, url) {
        var name = $(url ? "<a>" : "<span>").addClass("file").text(filename);
        if (url) name.attr("href", url);
        return $("<div>").addClass("autosmush-image-row").append(name);
    }

    var processFiles = function (index) {
        var image = images[index];
        var separator = image.indexOf(",");
        var pageId = image.slice(0, separator);
        var filename = image.slice(separator + 1);
        var pending = imageRow(filename).appendTo(pageGroups.get(pageId).section);
        resultElement.scrollTop(resultElement.scrollTop() + pending.offset().top - resultElement.offset().top);

        function showImageResult(message, statusClass, isError, url) {
            var row = imageRow(filename, url)
                .addClass("autosmush-image-done").toggleClass("pwas-error", isError);
            if (message) $("<span>").addClass("status " + statusClass).text(message).appendTo(row);
            pending.replaceWith(row);
        }

        $.ajax({
            url: optimizeUrl + "&id=" + encodeURIComponent(pageId) + "&file=" + encodeURIComponent(image),
            type: "POST",
            data: csrfData,
            dataType: "json",
            success: function (data) {
                numImages += 1;
                var error = data !== Object(data) ? "invalid JSON response: " + data : data.error_api || data.error;
                var previewUrl = data?.url && data.url !== "#" ? data.url : "";
                if (error) {
                    numFailedImages += 1;
                    showImageResult(error, data?.error_api ? "error api" : "error", true, previewUrl);
                } else if (data.skipped) {
                    showImageResult(data.skipped, "skipped", false, previewUrl);
                } else {
                    showImageResult(data.percentNew, "percent", false, previewUrl);
                }

                index += 1; // next item in images
                updateProgress(batch, index / images.length);

                if (images[index] != undefined && !canceled) {
                    processFiles(index);
                } else {
                    // processing of files finished, start with next batch
                    batch += 1;
                    if (batch < numBatches && !canceled) {
                        processBatch();
                    } else {
                        finished();
                        showReport();
                    }
                }
            },
            error: function (jqXHR, textStatus, errorThrown) {
                // optimization failed, timeout or some error on PW server? move to the next file anyway
                showImageResult(pwasMsg.error + " " + jqXHR.status + " (" + (errorThrown || textStatus) + ")", "error", true);

                numImages += 1;
                numFailedImages += 1;
                index += 1;
                updateProgress(batch, index / images.length);

                if (images[index] != undefined && !canceled) {
                    processFiles(index);
                } else {
                    // processing of files finished, start with next batch
                    batch += 1;
                    if (batch < numBatches && !canceled) { //batch+1 < numBatches?
                        processBatch();
                    } else {
                        finished();
                        showReport();
                    }
                }
            }
        });
    };

    var processBatch = function () {
        //progressBar1.attr("value", 0);
        progressBar1.val(0);
        
        resultElement.append("<div><span class='faded'>" + pwasMsg.filelist + "</span></div>")
            .scrollTop(resultElement[0].scrollHeight - resultElement.height()); // scroll to bottom;

        $.ajax({
            url: dataUrl + "&start=" + batch, //edit?name=AutoSmush?&mode=bulk&start=0
            type: "POST",
            data: csrfData,
            cache: false,
            dataType: "json",
            success: function (data) { // done
                // {"counter:"Processing batch 1 out of 5 - 20% complete","numBatches":xx,"numImages":xx,"images":["url1","url2",...]}
                // {"error":"xxx","numImages":0}
                if (data?.error) {
                    resultElement.children().last().text(data.error).addClass("pwas-error");
                    batchLoadFailed = true;
                    finished();
                    showReport();
                    return;
                }

                resultElement.children().last().remove();

                if (data?.counter) {
                    var c = data.counter.replace("{", "<span>").replace("}", "</span>");
                    percentElement.html(c);
                }

                // capture the total number of batches from every response, including
                // empty ones, so the first batch can still be skipped correctly below
                if (data?.numBatches !== undefined) {
                    numBatches = data.numBatches;
                }

                if (data?.counter) {
                    updateProgress(batch, 0);
                }

                if (data && data.numImages !== 0 && canceled === false) {
                    images = data.images;
                    addPageGroups(images, data.pages || {});
                    index = 0;
                    processFiles(index);
                } else if (data?.numImages === 0 && canceled === false && batch + 1 < numBatches) {
                    // empty batch (e.g. variations-only mode when a page has no variations):
                    // skip it and continue with the next batch
                    batch += 1;
                    processBatch();
                } else {
                    finished();
                    showReport();
                }
            },
            error: function (jqXHR, textStatus, errorThrown) { // fail
                batchLoadFailed = true;
                resultElement.children().last().addClass("pwas-error").empty().append(
                    $("<span>").addClass("status error").text(pwasMsg.error + " " + jqXHR.status + " (" + (errorThrown || textStatus) + ")")
                );
                batch += 1;
                if (batch < numBatches && !canceled) {
                    processBatch();
                } else {
                    finished();
                    showReport();
                }
            }
        });
    };

    $(pwasBtn).on("click", function (e) {

        e.preventDefault();

        var bulkEngine = $("#wrap_optBulkEngine");
        if (bulkEngine.find("input:checked").length === 0) {
            bulkEngine.addClass("inputError");
            bulkFeedback.text(pwasMsg.missingLocation);
            setTimeout(function () {
                bulkEngine.removeClass("inputError");
            }, 3000);
            return false;
        }

        var bulkAction = $("#wrap_optBulkAction");
        if (bulkAction.find("input:checked").length === 0) {
            bulkAction.addClass("inputError");
            bulkFeedback.text(pwasMsg.missingAction);
            setTimeout(function () {
                bulkAction.removeClass("inputError");
            }, 3000);
            return false;
        }

        bulkFeedback.text("");
        if (window.confirm(pwasMsg.confirm) === false) {
            return false;
        }

        $(pwasBtn).button("option", "disabled", true);
        $(pwasBtn).remove();

        $(pwcancelBtn).addClass("cancel_all_unhide");
        $(pwcancelBtn).button();

        percentElement.html("<span class='start'>" + pwasMsg.start + "</span>");

        progressBar.add(progressBar1).addClass("autosmush-progress-visible");

        batch = 0;
        processBatch();
    });

    resultElement.on("click", ".autosmush-image-row > a.file", function (e) {
        e.preventDefault();

        var currentItem = $(this);

        $.magnificPopup.open({
            type: "image",
            closeOnContentClick: true,
            items: {
                src: currentItem.attr("href")
            },
            callbacks: {
                open: function () {
                    var imgCaption = currentItem.text();
                    this.content.find(".mfp-title").text(imgCaption);
                }
            }
        });
    });

});
